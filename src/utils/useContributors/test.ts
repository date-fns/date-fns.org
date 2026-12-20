import { describe, it } from "mocha";
import assert from "node:assert/strict";
import { loadContributors } from "./loadContributors";

const url = "https://api.github.com/repos/date-fns/date-fns/contributors?per_page=100";
const next = '<https://api.github.com/repositories/123/contributors?page=2>; rel="next"';

describe("loadContributors", () => {
  it("retains page order and keeps requests on the original endpoint", async () => {
    const calls: string[] = [];
    const rows = Array.from({ length: 100 }, (_, i) => ({ id: i + 1 }));
    const result = await loadContributors(url, async (request) => {
      calls.push(String(request));
      return calls.length === 1
        ? Response.json(rows, { headers: { Link: next } })
        : Response.json([{ id: 101 }]);
    });

    assert.equal(result.length, 101);
    assert.equal(result[0].id, 1);
    assert.equal(result[100].id, 101);
    assert.deepEqual(calls, [url + "&page=1", url + "&page=2"]);
  });

  it("stops at the end even if the last page has 100 entries", async () => {
    let calls = 0;
    const result = await loadContributors(url, async () => {
      calls++;
      return Response.json(Array.from({ length: 100 }, (_, i) => ({ id: i })));
    });

    assert.equal(result.length, 100);
    assert.equal(calls, 1);
  });

  it("reports a failed page rather than returning incomplete credits", async () => {
    let calls = 0;
    await assert.rejects(
      loadContributors(url, async () => {
        calls++;
        return calls === 1
          ? Response.json([{ id: 1 }], { headers: { Link: next } })
          : new Response(null, { status: 503 });
      }),
      /Could not load contributors \(HTTP 503\)/,
    );
    assert.equal(calls, 2);
  });
});
