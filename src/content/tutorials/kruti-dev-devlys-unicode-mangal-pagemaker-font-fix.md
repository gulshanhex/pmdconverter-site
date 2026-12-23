---
title: "Kruti Dev, DevLys vs Unicode Mangal: Fix Hindi Font Boxes in PageMaker 7"
description: "Diagnose missing Hindi glyphs, legacy Kruti Dev or DevLys text encoding, and Unicode Mangal rendering in PageMaker 7; use a verified PDF or Word fallback if needed."
slug: "kruti-dev-devlys-unicode-mangal-pagemaker-font-fix"
published: 2026-12-22
draft: false
cta:
  text: "If your source PDF already displays the Hindi correctly, convert its visual pages to PMD locally."
  label: "Open PDF to PageMaker 7 (.pmd)"
  href: "/pdf-to-pagemaker-7-pmd-converter/"
faq:
  - question: "Why are Hindi letters showing as squares in PageMaker 7?"
    answer: "A missing font, a font without the required glyphs, a legacy text encoding mismatch or insufficient complex-script rendering can all produce incorrect text. Identify the original font and compare the same sample in a trusted application before replacing fonts."
  - question: "Are Kruti Dev and Mangal the same type of font?"
    answer: "Common Kruti Dev and DevLys publishing workflows use legacy character mappings. Mangal is a Unicode Devanagari OpenType font. Changing the font alone does not convert between those encodings, so your original text may become unreadable."
  - question: "Can I use Unicode Hindi in PMD Design Studio?"
    answer: "Yes, new Studio text can use its bundled Noto Sans Devanagari font. Keep an editable Studio backup. Exported PMD retains the rendered Hindi as flattened artwork, not native editable PageMaker text."
  - question: "Does Word to PMD automatically repair broken Hindi text?"
    answer: "No. Check the Word preview for correct matras, conjuncts and line breaks. If the source renders incorrectly in the browser, create a correct visual PDF in a compatible application first, then convert the PDF."
---

**Quick answer:** Hindi text that appears as boxes or Latin-looking characters may have a missing font, a legacy font-encoding mismatch or a rendering problem. Restore the exact original font first, then compare a copy of the document with a known-good reference. Do not replace every font blindly.

<div class="callout-cta"><p>If the font looks correct in a reference PDF, you can keep its visual appearance in a new image-based PMD.</p><a class="btn-primary btn-compact" href="/pdf-to-pagemaker-7-pmd-converter/">Open PDF to PageMaker 7 (.pmd)</a></div>

## Identify the problem before choosing a font

| Symptom | What to check |
| --- | --- |
| Squares or empty glyphs | Is the exact original font installed, and does it contain the needed characters? |
| Roman symbols instead of Hindi | Was the text typed using a legacy Kruti Dev or DevLys mapping? |
| Matras and conjuncts in the wrong positions | Does the program support the script shaping required by the Unicode font? |
| Layout looks correct on screen but wrong in print | Check font substitution, driver and the actual printed output. |

Microsoft documents [Mangal](https://learn.microsoft.com/en-us/typography/font-list/mangal) as a Unicode Devanagari OpenType family. In common older DTP workflows, legacy fonts map particular character codes to Hindi glyphs instead. A font substitution does not rewrite those underlying characters. The exact font and legacy mapping matter.

## Repair an editable PageMaker publication

1. Make a separate copy of the original PMD. Ask its creator for the exact font name, version if known, and a reference PDF or printed proof.
2. In the original text frame, identify whether the author used Kruti Dev, DevLys or a Unicode font. If uncertain, check a short piece of source text and the original typing workflow.
3. Close PageMaker and install the matching licensed font using [Windows font installation instructions](https://support.microsoft.com/en-us/windows/experience/personalization/manage-fonts-in-windows). Reopen the copy.
4. Test a short sentence containing ordinary letters, vowel signs and conjuncts. Compare the result with the reference. Do not overwrite the original until it matches.
5. Check a printed or exported proof, including bold text, line wraps and page breaks. Adobe's [font technology notes](https://helpx.adobe.com/fonts/web/using/adobe-type-resources-faq.html) explain that certain legacy PageMaker font and print combinations can behave differently from the on-screen appearance.

Installing a keyboard layout helps enter new text; it does not change the mapping of text already saved in an old PMD. If you need to move between a legacy encoding and Unicode, use an appropriate mapping conversion for the exact font and inspect a short sample against your source. This site does not provide a Kruti Dev-to-Unicode text converter.

## If the goal is a readable submission or print

When editable PageMaker text is not required, make a correct PDF from the original program first and inspect its Hindi visually. Convert that PDF to PMD. If you already have DOC or DOCX, try Word to PMD and check every page preview before converting. Neither tool repairs incorrectly rendered text.

For a new text layout on phone or desktop, open Design Studio, create a blank page, add a Text layer, and choose **Noto Sans Devanagari** in Properties. Type Unicode Hindi using your device's input method. Studio keeps this text editable in its draft and backup; exported PMD flattens the page.

<figure class="media-figure"><a href="/media/docs/studio-guide-hindi-font.webp" target="_blank" rel="noopener"><img src="/media/docs/studio-guide-hindi-font.webp" width="1280" height="900" alt="Real PMD Design Studio showing a Hindi text layer and selected Noto Sans Devanagari font" loading="lazy" decoding="async" style="height:auto;"></a><figcaption>Browser Studio Unicode example: arrow 1 points to the selected font dropdown. This is not the native PageMaker 7 font dialog.</figcaption></figure>

## Troubleshooting and next steps

- **Legacy text still displays Roman characters:** Confirm the specific legacy font, not only the font family category.
- **Unicode words look different in PageMaker:** Test the same text in a Unicode-aware editor. If it renders correctly there but not PageMaker, use a verified PDF copy rather than guessing font substitutions.
- **The exported PMD cannot be edited as text:** Reopen the Word document or Studio backup. Converters do not recreate the characters from flattened page images.

<div class="callout-cta"><p>Already have a Word document with correctly rendered Hindi? Review its preview first.</p><a class="btn-primary btn-compact" href="/word-doc-and-docx-to-pagemaker-7-pmd-converter/">Open Word to PageMaker 7 (.pmd)</a></div>

Related guides: [install fonts on Windows](/tutorials/install-fonts-for-pagemaker-7/), [create and edit Studio layers](/tutorials/design-studio-edit-and-arrange/), [save Studio backups and export](/tutorials/design-studio-save-and-export/).
