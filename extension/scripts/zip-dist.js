const { execSync } = require('child_process')
const { existsSync } = require('fs')
const path = require('path')

const dist = path.resolve(__dirname, '..', 'dist')
if (!existsSync(dist)) {
  console.error('dist/ not found — run `pnpm build` first')
  process.exit(1)
}

const out = path.resolve(__dirname, '..', 'page-summarizer.zip')
try {
  execSync(`cd ${dist} && zip -r ${out} .`, { stdio: 'inherit' })
  console.log('Created', out)
} catch (e) {
  console.error(e)
  process.exit(2)
}
