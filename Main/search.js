const cwd = process.cwd();
const glob = new Bun.Glob("**/*.ts");

for await (const filePath of glob.scan({ cwd, onlyFiles: true })) {
  const contents = await Bun.file(`${cwd}/${filePath}`).text();
  const firstLine = contents.split(/\r?\n/, 1)[0] ?? "";

  if (!firstLine.startsWith("/*")) {
    console.log(filePath);
  }
}
