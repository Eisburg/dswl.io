import fs from "node:fs"
import path from "node:path"

function walk(dir)
{
  const out = []
  for (const entry of fs.readdirSync(dir, { withFileTypes: true }))
  {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory())
    {
      if (entry.name === "node_modules" || entry.name === "dist") continue
      out.push(...walk(full))
    }
    else if (/\.(ts|tsx|js|mjs|cjs)$/.test(entry.name))
    {
      out.push(full)
    }
  }
  return out
}

function indentOf(line)
{
  const match = line.match(/^(\s*)/)
  return match ? match[1] : ""
}

function fixAllman(source)
{
  const lines = source.replace(/\r\n/g, "\n").split("\n")
  const result = []

  for (let i = 0; i < lines.length; i++)
  {
    let line = lines[i].replace(/[ \t]+$/g, "")

    if (/^\s*\{\s*$/.test(line))
    {
      let prev = null
      for (let j = result.length - 1; j >= 0; j--)
      {
        if (result[j].trim() !== "")
        {
          prev = result[j]
          break
        }
      }
      line = prev ? `${indentOf(prev)}{` : "{"
    }

    if (/^\s*(else\b|catch\b|finally\b)/.test(line))
    {
      let prev = null
      for (let j = result.length - 1; j >= 0; j--)
      {
        if (result[j].trim() !== "")
        {
          prev = result[j]
          break
        }
      }
      if (prev && /^\s*\}\s*$/.test(prev))
      {
        line = `${indentOf(prev)}${line.trim()}`
      }
    }

    result.push(line)
  }

  let text = result.join("\n")
  if (!text.endsWith("\n")) text += "\n"
  return text
}

const roots = process.argv.slice(2)
const files = roots.flatMap((root) =>
  fs.statSync(root).isDirectory() ? walk(root) : [root]
)

for (const file of files)
{
  const before = fs.readFileSync(file, "utf8")
  const after = fixAllman(before)
  if (after !== before)
  {
    fs.writeFileSync(file, after)
    console.log("fixed", path.relative(process.cwd(), file))
  }
}
