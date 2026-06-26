let fontReady: Promise<void> | null = null;

export function ensureCascadiaFont(): Promise<void> {
  if (!fontReady) {
    fontReady = (async () => {
      const regular = new FontFace(
        "Cascadia Code",
        `url("${import.meta.env.BASE_URL}fonts/cascadia-code-latin-400-normal.woff2")`,
        { weight: "400" },
      );
      const bold = new FontFace(
        "Cascadia Code",
        `url("${import.meta.env.BASE_URL}fonts/cascadia-code-latin-700-normal.woff2")`,
        { weight: "700" },
      );

      const [regularFace, boldFace] = await Promise.all([
        regular.load(),
        bold.load(),
      ]);

      document.fonts.add(regularFace);
      document.fonts.add(boldFace);
      await document.fonts.ready;
    })();
  }

  return fontReady;
}
