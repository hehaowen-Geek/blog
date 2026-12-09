const basicConfig = {
	title: '2_haowen_V',
	subtitle: '顺天意,承因果,今日方知我是我',
	// 站点资料
	description: '记录网络安全、CTF 赛事与人工智能的学习笔记和实验。',
	author: {
		name: '2_haowen_V',
		avatar: '/avatar.jpg',
		email: 'hehaowen.cn@outlook.com',
		homepage: 'https://hehaowen.com.cn/',
	},
	copyright: {
		abbr: 'CC BY-NC-SA 4.0',
		name: '署名-非商业性使用-相同方式共享 4.0 国际',
		url: 'https://creativecommons.org/licenses/by-nc-sa/4.0/deed.zh-hans',
	},
	favicon: '/favicon.png',
	language: 'zh-CN',
	timeEstablished: '2026-05-20',
	timeZone: 'Asia/Shanghai',
	url: 'https://hehaowen.com.cn/',
	defaultCategory: '未分类',
}

const blog = {
	...basicConfig,
	giscus: {
		repo: 'hehaowen-Geek/blog',
		repoId: 'R_kgDOSk84yg',
		category: 'Announcements',
		categoryId: 'DIC_kwDOSk84ys4DJ5N0',
	},
}

export const myFeed = {
	author: blog.author.name,
	title: blog.title,
	desc: blog.subtitle,
	link: blog.url,
	avatar: blog.author.avatar,
	icon: blog.favicon,
	feed: new URL('/atom.xml', blog.url).href,
}

export default blog
