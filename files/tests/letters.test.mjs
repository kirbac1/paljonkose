import {it,expect,vi} from "vitest";
import {avaa} from "../digest/db.mjs";
import {draft,queue,deliver,helsinki} from "../digest/letters.mjs";

it("handles Finnish daylight saving changes",()=>{
  expect(helsinki("2026-03-29T03:30")).toBeNull();
  expect(helsinki("2026-10-25T03:30")).toBeNull();
  expect(helsinki("2026-07-12T12:15")).toBe(Date.parse("2026-07-12T09:15Z"));
});
it("snapshots the audience, skips unsubscribes and respects the daily limit across workers",async()=>{
  const db=await avaa(":memory:"),send=vi.fn();
  const add=(name,topics=[])=>{
    const token=db.tilaa(name+"@example.org",topics,[]).avain;
    db.vahvista(token);
    return token;
  };
  const t=add("former");
  add("active");add("other",["energia"]);
  const create=()=>draft(db,{subject:"News",body:"Body",area:"valtio",topic:"raha"});
  const now=Date.now(),id=create();
  expect(queue(db,id,now,1)).toBe(false);
  expect(queue(db,id,now,2)).toBe(true);
  expect(queue(db,id,now,2)).toBe(false);
  expect(queue(db,create(),now+1,2)).toBe(true);
  db.peru(t);add("late");
  const run=time=>deliver(db,"https://example.org",send,time);
  await run(now-1);
  expect(send).not.toHaveBeenCalled();
  await Promise.all([run(now+2),run(now+2)]);
  expect(send).toHaveBeenCalledTimes(1);
  expect(send.mock.calls[0][0].to).toBe("active@example.org");
  await run(now+86400000);
  expect(send).toHaveBeenCalledTimes(2);
  db.sulje();
});
