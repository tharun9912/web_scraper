import puppeteer from "puppeteer";
import fs from "fs";
import archiver from "archiver";
import path from "path";

export const fetchCaptcha = async (req, res) => {
  try {
    const browser = await puppeteer.launch({ headless: true });
    const page = await browser.newPage();
    await page.goto("https://newdelhi.dcourts.gov.in/cause-list-%e2%81%84-daily-board/");

    const captchaElement = await page.waitForSelector("#siwp_captcha_image_0", { timeout: 10000 });
    const captchaSrc = await captchaElement.screenshot({ encoding: "base64" });

    await browser.close();
    res.json({ captchaSrc: `data:image/png;base64,${captchaSrc}` });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch captcha" });
  }
};

export const downloadCauseLists = async (req, res) => {
  const { complexValue, date, causeType, captchaValue } = req.body;

  if (!complexValue || !date || !captchaValue) {
    return res.status(400).json({ error: "Please provide complex, date, and captcha" });
  }

  try {
    const browser = await puppeteer.launch({ headless: true });
    const page = await browser.newPage();
    await page.goto("https://newdelhi.dcourts.gov.in/cause-list-%e2%81%84-daily-board/");

    // Fill form
    await page.select("#est_code", complexValue.split(",")[0]);
    await page.type("#date", date);
    await page.type("#siwp_captcha_value_0", captchaValue);

    const submitBtn = await page.$('input[type="submit"][value="Search"]');
    await submitBtn.click();
    await new Promise(resolve => setTimeout(resolve, 5000));

    // Collect PDFs
    const pdfLinks = await page.$$eval("a[href$='.pdf']", links => links.map(a => a.href));
    if (!pdfLinks.length) {
      await browser.close();
      return res.status(404).json({ error: "No PDFs found or CAPTCHA incorrect" });
    }

    // Create ZIP
    const zipPath = path.join("downloads", "causeLists.zip");
    fs.mkdirSync("downloads", { recursive: true });
    const output = fs.createWriteStream(zipPath);
    const archive = archiver("zip");
    archive.pipe(output);

    for (let i = 0; i < pdfLinks.length; i++) {
      const pdfPage = await page.goto(pdfLinks[i]);
      const buffer = await pdfPage.buffer();
      archive.append(buffer, { name: `causeList_${i + 1}.pdf` });
    }

    await archive.finalize();
    await browser.close();

    res.download(zipPath, "causeLists.zip", err => {
      if (err) console.error(err);
      fs.unlinkSync(zipPath);
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Download failed" });
  }
};
