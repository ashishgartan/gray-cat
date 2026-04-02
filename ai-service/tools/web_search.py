import asyncio
import re
from html import unescape
from email.utils import parsedate_to_datetime
from urllib.parse import parse_qs, quote, unquote, urlparse
from xml.etree import ElementTree

import httpx
from langsmith import traceable

from state.agent_state import WebSearchState


def _strip_tags(value: str) -> str:
    return re.sub(r"<[^>]+>", "", value).strip()


def _extract_real_url(href: str) -> str:
    """Extract the real destination URL from a DuckDuckGo redirect link.
    
    DDG wraps all links like:
      //duckduckgo.com/l/?uddg=https%3A%2F%2Fnews.google.com...
    This decodes the `uddg` param to get the actual URL.
    """
    if "duckduckgo.com/l/?" in href:
        # Add scheme if missing so urlparse works correctly
        if href.startswith("//"):
            href = "https:" + href
        parsed = urlparse(href)
        params = parse_qs(parsed.query)
        uddg = params.get("uddg", [None])[0]
        if uddg:
            return unquote(uddg)
    return href


def _parse_search_results(html: str, limit: int = 5) -> list[dict]:
    """Parse top DuckDuckGo HTML results from the response body."""
    block_pattern = re.compile(
        r'<div[^>]*class="[^"]*\bresult\b[^"]*"[^>]*>(?P<block>.*?)</div>\s*</div>?',
        re.IGNORECASE | re.DOTALL,
    )
    title_pattern = re.compile(
        r'<a[^>]*class="result__a"[^>]*href="(?P<href>[^"]+)"[^>]*>(?P<title>.*?)</a>',
        re.IGNORECASE | re.DOTALL,
    )
    snippet_pattern = re.compile(
        r'<[^>]*class="[^"]*result__snippet[^"]*"[^>]*>(?P<snippet>.*?)</[^>]+>',
        re.IGNORECASE | re.DOTALL,
    )

    results = []
    blocks = [match.group("block") for match in block_pattern.finditer(html)]
    if not blocks:
        blocks = [html]

    for block in blocks:
        title_match = title_pattern.search(block)
        if not title_match:
            continue

        title = _strip_tags(unescape(title_match.group("title")))
        href = _extract_real_url(unescape(title_match.group("href")))
        snippet_match = snippet_pattern.search(block)
        snippet = (
            _strip_tags(unescape(snippet_match.group("snippet")))
            if snippet_match
            else ""
        )
        if title and href:
            results.append({"title": title, "url": href, "snippet": snippet})
        if len(results) == limit:
            break
    return results


def _is_news_query(query: str) -> bool:
    normalized = " ".join(query.lower().strip().split())
    markers = (
        "news",
        "headline",
        "headlines",
        "latest",
        "breaking",
        "current affairs",
        "today",
    )
    return any(marker in normalized for marker in markers)


def _normalize_pub_date(value: str) -> str:
    try:
        return parsedate_to_datetime(value).isoformat()
    except Exception:
        return value.strip()


def _parse_google_news_rss(xml_text: str, limit: int = 5) -> list[dict]:
    root = ElementTree.fromstring(xml_text)
    results = []

    for item in root.findall("./channel/item"):
        title = (item.findtext("title") or "").strip()
        url = (item.findtext("link") or "").strip()
        snippet = _strip_tags(unescape(item.findtext("description") or ""))
        source = (item.findtext("source") or "").strip()
        published_at = _normalize_pub_date(item.findtext("pubDate") or "")

        if title and url:
            results.append(
                {
                    "title": title,
                    "url": url,
                    "snippet": snippet,
                    "source": source,
                    "published_at": published_at,
                }
            )
        if len(results) == limit:
            break

    return results


async def _fetch_google_news_results(
    client: httpx.AsyncClient,
    query: str,
    limit: int = 5,
) -> list[dict]:
    url = (
        "https://news.google.com/rss/search"
        f"?q={quote(query)}&hl=en-IN&gl=IN&ceid=IN:en"
    )
    response = await client.get(url)
    response.raise_for_status()
    return _parse_google_news_rss(response.text, limit=limit)


@traceable(name="tool:web_search")
async def search_web_logic(state: WebSearchState) -> dict:
    """Run a lightweight DuckDuckGo HTML search and return the top results."""
    query = state.get("query", "").strip()
    if not query:
        return {"results": None, "error": "No search query provided.", "trace": ["web_search_no_query"]}

    url = f"https://html.duckduckgo.com/html/?q={quote(query)}"
    
    # Updated pattern to capture: link, title, and the snippet (result__snippet)
    # This searches for a result block and extracts the sub-parts.
    pattern = re.compile(
        r'<div[^>]*class="[^"]*result[^"]*"[^>]*>.*?'
        r'<a[^>]*class="result__a"[^>]*href="(?P<href>[^"]+)"[^>]*>(?P<title>.*?)</a>.*?'
        r'<a[^>]*class="result__snippet"[^>]*>(?P<snippet>.*?)</a>',
        re.IGNORECASE | re.DOTALL,
    )

    for attempt in range(2):
        try:
            timeout = httpx.Timeout(8.0, connect=3.0)
            # Use a modern user agent to prevent bot checks
            headers = {
                "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36",
                "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8",
                "Accept-Language": "en-US,en;q=0.9",
            }
            async with httpx.AsyncClient(timeout=timeout, headers=headers, follow_redirects=True) as client:
                if _is_news_query(query):
                    news_results = await _fetch_google_news_results(client, query)
                    if news_results:
                        return {
                            "results": news_results,
                            "error": None,
                            "trace": ["web_search_news_success"],
                        }

                response = await client.get(url)
                response.raise_for_status()
                html = response.text

            results = []
            for match in pattern.finditer(html):
                title = _strip_tags(unescape(match.group("title")))
                href = _extract_real_url(unescape(match.group("href")))
                snippet = _strip_tags(unescape(match.group("snippet")))
                
                if title and href:
                    results.append({
                        "title": title, 
                        "url": href,
                        "snippet": snippet or "No description available."
                    })
                if len(results) == 5:
                    break
        
            # Fallback pattern for simple list (if snippets are missing)
            if not results:
                 simple_pattern = re.compile(
                    r'<a[^>]*class="result__a"[^>]*href="(?P<href>[^"]+)"[^>]*>(?P<title>.*?)</a>',
                    re.IGNORECASE | re.DOTALL,
                 )
                 for match in simple_pattern.finditer(html):
                     title = _strip_tags(unescape(match.group("title")))
                     href = _extract_real_url(unescape(match.group("href")))
                     if title and href:
                         results.append({"title": title, "url": href, "snippet": "..."})
                     if len(results) == 5:
                         break

            if not results:
                return {"results": [], "error": None, "trace": ["web_search_empty"]}

            return {"results": results, "error": None, "trace": ["web_search_success"]}
        except Exception as exc:
            if attempt == 0:
                await asyncio.sleep(1)
                continue
            return {
                "results": None,
                "error": f"Web search failed: {exc}",
                "trace": ["web_search_failed"],
            }

    return {"results": None, "error": "Exhausted retries", "trace": ["web_search_exhausted"]}
