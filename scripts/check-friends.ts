import { mkdir, writeFile } from 'node:fs/promises'
import process from 'node:process'
import { createInterface } from 'node:readline/promises'
import groups from '../src/data/friends'

const entries = groups.flatMap(group => group.entries)
const all = process.argv[2] === '--all'
let query = process.argv.slice(2).join(' ')
if (!query) {
	const prompt = createInterface({input: process.stdin, output: process.stdout})
	try { query = await prompt.question('友链名称或网址：') } finally { prompt.close() }
}
const sites = all ? entries : entries.filter(site => Object.values(site).join(' ').toLowerCase().includes(query.toLowerCase()))
if (!sites.length && /^https?:\/\//.test(query)) sites.push({ author: query, link: query })
if (!sites.length) throw new Error('未找到匹配的友链')
const results = await Promise.all(sites.map(async site => {
	const start = Date.now()
	try {
		const response = await fetch(site.link, {method: 'HEAD', signal: AbortSignal.timeout(10000)})
		return { url: site.link, status: response.status, server: response.headers.get('server') || '', ms: Date.now() - start }
	} catch (error) {
		return { url: site.link, status: String(error), server: '', ms: Date.now() - start }
	}
}))
console.table(results)
if (all) {
	await mkdir('logs', {recursive: true})
	const base = `logs/feeds-check-${Date.now()}`
	const csv = results.map(row => Object.values(row).map(cell => `"${String(cell).replaceAll('"', '""')}"`).join(','))
	await Promise.all([
		writeFile(`${base}.csv`, ['url,status,server,ms', ...csv].join('\n')),
		writeFile(`${base}.log`, JSON.stringify(results, null, 2)),
	])
	console.log(base)
}
