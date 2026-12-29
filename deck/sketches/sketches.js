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
