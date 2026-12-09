import { mkdir, writeFile } from 'node:fs/promises'
import process from 'node:process'
import { createInterface } from 'node:readline/promises'
import { Temporal } from 'temporal-polyfill'
import blog from '../blog.config'

const prompt = createInterface({ input: process.stdin, output: process.stdout })
try {
	const title = (process.argv.slice(2).join(' ') || await prompt.question('文章标题：')).trim()
	if (!title || /[/\\\p{Cc}]/u.test(title) || /^\.+$/u.test(title))
		throw new Error('请输入有效标题，标题中不能包含路径分隔符。')
	const date = Temporal.Now.plainDateISO(blog.timeZone)
	const directory = `content/posts/${date.year}`
	await mkdir(directory, { recursive: true })
	const file = `${directory}/${title}.md`
	await writeFile(file, ['---', `title: ${JSON.stringify(title)}`, `date: ${date.toString()}`, 'draft: true', '---', '', ''].join('\n'), { flag: 'wx' })
	console.log(file)
} finally {
	prompt.close()
}
