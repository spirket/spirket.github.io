// Where "Read the docs" goes. A guide is one page for both languages, or one for each when their addresses differ.
export const guideUrl = (pkg, lang) => pkg.docs[lang] + (pkg.guide?.[lang] ?? pkg.guide ?? 'install/');
