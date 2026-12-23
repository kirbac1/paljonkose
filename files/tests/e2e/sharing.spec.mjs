import { test, expect } from "@playwright/test";

test("custom link reopens decimal prices, supplies previews and downloads PNGs",async({page,context,request})=>{
  await context.grantPermissions(["clipboard-read","clipboard-write"]);
  await page.setViewportSize({width:390,height:844});
  await page.goto("/");
  await page.getByLabel("Summa euroina").fill("10 000,50");
  await page.getByLabel("Summa euroina").press("Enter");
  await page.getByLabel("Yksikköhinta euroina").fill("25,25");
  await page.getByRole("button",{name:"Jaa laskelma"}).click();
  const dialog=page.getByRole("dialog");
  await dialog.getByRole("button",{name:"Kopioi linkki"}).click();
  await expect(dialog).toContainText("Kopioitu");
  const url=await page.evaluate(()=>navigator.clipboard.readText());
  expect(new URL(url).searchParams.get("price")).toBe("25.25");
  expect(new URL(url).searchParams.get("amount")).toBe("10000.5");
  for(const [format,w,h] of [["wide",1200,630],["square",1080,1080],["story",1080,1920]]){
    await dialog.locator("select").selectOption(format);
    const img=dialog.locator("img");
    await expect.poll(()=>img.evaluate(x=>[x.naturalWidth,x.naturalHeight])).toEqual([w,h]);
    const download=page.waitForEvent("download");
    await dialog.locator("a[download]").click();
    expect((await download).suggestedFilename()).toBe("paljonkose-"+format+".png");
  }
  await page.goto(url);
  await expect(page.getByTestId("count")).toHaveText("396");
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute("content",/396/);
  const image=await page.locator('meta[property="og:image"]').getAttribute("content");
  expect((await request.get(image)).headers()["content-type"]).toContain("image/png");
  await page.getByRole("button",{name:"In English"}).click();
  await page.reload();
  await expect(page.getByTestId("count")).toHaveText("396");
  await expect(page.getByLabel("Unit price in euros")).toHaveValue("25.25");
  for(const path of ["/s/?amount=-100&unit=hoit","/s/?unit=hoit&amount=10&item=koko","/social/story.png?amount=10&unit=x"]){
    expect((await request.get(path)).status()).toBe(400);
  }
});

test("native share and cancel, social destinations, and narrow-screen layout",async({page})=>{
  await page.addInitScript(()=>{
    navigator.canShare=()=>true;
    navigator.share=async payload=>{
      window.shared=payload.files?.[0]?.name||payload.url;
      throw new DOMException("cancelled","AbortError");
    };
  });
  await page.setViewportSize({width:320,height:680});
  await page.goto("/en/");
  await page.getByRole("button",{name:"Share calculation"}).click();
  const dialog=page.getByRole("dialog");
  await dialog.getByText("Share via…").click();
  expect(await page.evaluate(()=>window.shared)).toContain("/en/p/");
  await dialog.getByRole("button",{name:"Share image"}).click();
  expect(await page.evaluate(()=>window.shared)).toBe("paljonkose-square.png");
  await expect(dialog).not.toContainText("Copying failed");
  for(const name of ["WhatsApp","Facebook","LinkedIn","X"]){
    const href=await dialog.getByRole("link",{name,exact:true}).getAttribute("href");
    expect(decodeURIComponent(href)).toContain("/en/p/");
  }
  expect(await dialog.evaluate(el=>el.scrollWidth-el.clientWidth)).toBe(0);
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
});

test("all comparisons, methods and a fractional share work on phones and desktop",async({page})=>{
  for(const width of [320,390,768,1024,1440]){
    await page.setViewportSize({width,height:850});
    await page.goto("/s/?amount=1&unit=hoit");
    await expect(page.getByTestId("count")).not.toHaveText("0");
    await page.getByRole("button",{name:"Kunta",exact:true}).click();
    const town=page.getByLabel("Kotikunta");
    await expect(town.locator("option")).toHaveCount(308);
    await town.selectOption({label:"Turku"});
    await expect(page.locator(".metric")).toContainText("< 0,01");
    await page.getByRole("button",{name:"Kotitalous",exact:true}).click();
    await page.getByLabel("Valitse menoerä").selectOption("koko");
    await page.getByLabel("Kotitalouden kuukausibudjetti").fill("1789");
    await expect(page.locator(".metric")).toContainText(/1\s?789/);
    await page.getByRole("button",{name:"Vuodet"}).click();
    await page.locator(".compare select").selectOption("2025");
    await expect(page.locator(".metric")).toContainText("1,81");
    await page.getByRole("button",{name:"Menot",exact:true}).click();
    await expect(page.locator(".bar")).toHaveCount(2);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
  }
  await page.getByRole("link",{name:"Lähteet",exact:true}).click();
  await page.getByRole("link",{name:"In English"}).click();
  await expect(page.getByRole("heading",{level:1})).toHaveText("How we calculate");
});

test("standard preview and calculator page retain language and price", async({page,request})=>{
  await page.goto("/en/p/pma-hoit-42000.5/");
  await expect(page.locator(".amount")).toContainText("Ukraine: military aid");
  const png = await page.locator('meta[property="og:image"]').getAttribute("content");
  expect((await request.get(png)).headers()["content-type"]).toBe("image/png");
  await page.getByText("Edit or share this calculation").click();
  await expect(page.getByLabel("Unit price in euros")).toHaveValue("42000.5");
  await page.getByRole("button",{name:"Reset"}).click();
  await expect(page.getByLabel("Unit price in euros")).toHaveValue("48000");
  expect((await request.get("/en/og-default.png")).status()).toBe(200);
});
