import { useJSON } from "~/utils/useJSON";
import { RequestHookResult } from "~/types/hooks";
import { loadContributors } from "./loadContributors";

const CONTRIBUTORS_URL =
  "https://api.github.com/repos/date-fns/date-fns/contributors?per_page=100";

interface Contributor {
  id: number;
  url: string;
  avatarUrl: string;
  name: string;
}

export function useContributors(): RequestHookResult<Contributor[]> {
  const [result, meta] = useJSON(CONTRIBUTORS_URL, loadContributors);

  if (result) {
    return [
      result.map((user) => ({
        id: user.id,
        url: user.html_url,
        avatarUrl: user.avatar_url,
        name: user.login,
      })),
      meta,
    ];
  }

  return [result, meta];
}
