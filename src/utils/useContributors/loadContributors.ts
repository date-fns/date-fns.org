interface ContributorResult {
  id: number;
  html_url: string;
  avatar_url: string;
  login: string;
}

export async function loadContributors(
  url: string,
  fetchPage: typeof fetch = fetch,
): Promise<ContributorResult[]> {
  const pageUrl = new URL(url);
  const contributors: ContributorResult[] = [];

  for (let page = 1; ; page++) {
    pageUrl.searchParams.set("page", String(page));

    const response = await fetchPage(pageUrl);
    if (!response.ok) {
      throw new Error(`Could not load contributors (HTTP ${response.status})`);
    }

    const results = await response.json();
    if (!Array.isArray(results)) {
      throw new Error("Unexpected contributor response");
    }

    contributors.push(...results);

    // Only use the relation to decide if another page exists. Requests stay on
    // the original endpoint rather than following URLs from the response.
    const link = response.headers.get("Link") || "";
    if (!/<[^>]+>;\s*rel="next"/.test(link)) {
      return contributors;
    }
  }
}
