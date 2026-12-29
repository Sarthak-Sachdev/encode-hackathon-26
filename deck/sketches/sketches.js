// Each entry draws one 1600x900 Excalidraw-style sketch. Rendered by render.mjs.

const SKETCHES = {
  // Two holes in the bucket: where SME money leaks out.
  problem(d) {
    d.text(800, 70, "Money leaves a small business through two holes nobody watches", { size: 50, bold: true, align: "center" });
    d.box(560, 170, 480, 300, "Business\nbank account", { fill: "blue", size: 46, sub: "£££" });
    d.arrow(640, 470, 400, 640, null, { bend: 0.4, color: "#c92a2a" });
    d.arrow(960, 470, 1200, 640, null, { bend: -0.4, color: "#c92a2a" });
    d.box(150, 640, 520, 200, "Hole 1: fake invoices", { fill: "red", size: 40,
      sub: "\"We've changed banks,\nplease pay today\"" });
    d.box(930, 640, 520, 200, "Hole 2: unseen card billers", { fill: "amber", size: 40,
      sub: "forgotten SaaS, price rises,\nbreached vendors" });
    d.note(90, 200, 380, 170, "Business email\ncompromise: one of the\ncostliest cybercrimes");
    d.note(1130, 200, 380, 170, "Nobody knows how\nmany tools are on\nthe company card");
  },

  // Product architecture: one ledger, two features.
  architecture(d) {
    d.text(800, 60, "One payee ledger powers both features", { size: 52, bold: true, align: "center" });
    d.box(60, 170, 330, 150, "Bank statement", { fill: "grey", sub: "CSV export" });
    d.box(60, 560, 330, 150, "New invoice", { fill: "grey", sub: "PDF + the email it came in" });
    d.box(520, 330, 420, 230, "Payee Ledger", { fill: "blue", size: 46,
      sub: "who you pay, how often,\nwhich bank account,\nwhich email domain" });
    d.arrow(390, 245, 515, 400, null, { bend: 0.2 });
    d.text(330, 360, "clean + group", { size: 28, color: "#495057" });
    d.arrow(390, 640, 1060, 650, "extract fields");
    d.box(1070, 160, 470, 200, "Spend Audit", { fill: "amber", size: 42,
      sub: "subscriptions, price rises,\nbreached + unused vendors" });
    d.box(1070, 560, 470, 200, "Invoice Check", { fill: "red", size: 42,
      sub: "safe / caution / high risk\nwith plain-English reasons" });
    d.arrow(940, 400, 1065, 270, null, { bend: 0.2 });
    d.arrow(940, 500, 1065, 640, null, { bend: -0.2 });
    d.box(1120, 800, 370, 80, "Drafted emails", { fill: "green", size: 34 });
    d.arrow(1305, 760, 1305, 798, null);
    d.note(440, 730, 560, 140, "AI reads messy text + drafts emails.\nDeterministic rules decide the verdict.\nAccount numbers masked before AI.");
  },

  // Concept wireframe for the Invoice Check verdict screen (Phase 3).
  invoiceCheck(d) {
    d.box(40, 30, 1520, 840, null, { fill: "white", rounded: false });
    d.text(80, 80, "Invoice Check", { size: 48, bold: true });
    d.text(1520, 80, "concept sketch: real screenshot after Phase 3", { size: 28, align: "right", color: "#868e96" });
    d.box(80, 130, 1440, 130, "HIGH RISK: don't pay this invoice yet", { fill: "red", size: 52,
      sub: "Acme Print Ltd · ACME-2026-038 · £1,330.80" });
    const flags = [
      ["Bank details changed", "6 previous payments went to 20-45-77 ****7265. This invoice says 04-00-75 ****4756."],
      ["Look-alike sender domain", "acme-prints.co.uk is not acme.co.uk (the domain on every past invoice)."],
      ["Pressure language", "\"changed banks\", \"pay today\", \"reply by email only\""],
    ];
    flags.forEach(([t, s], i) => {
      const y = 300 + i * 125;
      d.ellipse(130, y + 50, 60, 60, "!", { fill: "red", size: 40 });
      d.text(185, y + 30, t, { size: 38, bold: true });
      d.text(185, y + 72, s, { size: 28, color: "#495057" });
    });
    d.box(80, 690, 660, 150, "Previously", { fill: "green", size: 34, sub: "20-45-77 · ****7265\naccounts@acme.co.uk" });
    d.box(780, 690, 400, 150, "This invoice", { fill: "red", size: 34, sub: "04-00-75 · ****4756\nacme-prints.co.uk" });
    d.box(1220, 720, 300, 90, "Verify with supplier", { fill: "violet", size: 32 });
  },

  // Concept wireframe for the Spend Audit page (Phase 4).
  spendAudit(d) {
    d.box(40, 30, 1520, 840, null, { fill: "white", rounded: false });
    d.text(80, 80, "Spend Audit: who has my card?", { size: 48, bold: true });
    d.text(1520, 80, "concept sketch: real screenshot after Phase 4", { size: 28, align: "right", color: "#868e96" });
    const cards = [["£754", "a month on 23\nsubscriptions", "blue"], ["2", "vendors\nbreached", "red"],
      ["2", "price\nrises", "amber"], ["£981", "a year\nto save", "green"]];
    cards.forEach(([big, small, fill], i) => d.box(80 + i * 365, 130, 330, 190, big, { fill, size: 64, sub: small, subSize: 28 }));
    const rows = [["PixelVault Stock", "£14.99", [["Breached", "red"]]],
      ["Adobe Creative Cloud", "£79.97", [["Price up 40%", "amber"]]],
      ["Slack", "£105.30", [["Price up 20%", "amber"]]],
      ["Dropbox", "£16.58", [["Likely unused", "grey"], ["Overlaps Google Drive", "blue"]]],
      ["Figma", "£45.00", []]];
    d.line(80, 360, 1520, 360);
    rows.forEach(([name, cost, chips], i) => {
      const y = 400 + i * 90;
      d.text(100, y, name, { size: 36, bold: true });
      d.text(640, y, cost + " /mo", { size: 34 });
      let x = 840;
      chips.forEach(([c, f]) => { x += d.chip(x, y - 26, c, f) + 16; });
      d.line(80, y + 45, 1520, y + 45, { color: "#ced4da", width: 1 });
    });
  },

  // How the project is built: the GPAM loop.
  gpam(d) {
    d.text(800, 60, "How it's built: the GPAM loop, every phase", { size: 52, bold: true, align: "center" });
    const steps = [
      [110, "1. Plan", "M: grill the idea\nG: /plan-eng-review", "violet"],
      [480, "2. Build", "M: failing test first\nA: simple, surgical code", "blue"],
      [850, "3. Verify", "P: run it, show evidence\nG: /review the diff", "amber"],
      [1220, "4. Ship", "tick the phase doc,\ncommit + update deck", "green"],
    ];
    steps.forEach(([x, t, s, f]) => d.box(x, 200, 290, 260, t, { fill: f, size: 46, sub: s, subSize: 27 }));
    [[400, 475], [770, 845], [1140, 1215]].forEach(([a, b]) => d.arrow(a, 330, b, 330));
    d.arrow(1365, 465, 255, 465, "next phase", { bend: -0.35 });
    d.text(800, 760, "G = gstack (Garry Tan)   P = pstack (Lauren Tan)   A = Karpathy guidelines   M = Matt Pocock's skills",
      { size: 30, align: "center", color: "#495057" });
  },
};
