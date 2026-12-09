const basicConfig = {
	title: '2_haowen_V',
	subtitle: '顺天意,承因果,今日方知我是我',
	// 站点资料
	description: '博客',
	author: {
		name: '2_haowen_V',
		avatar: 'https://img.hehaowen.com.cn/image/avatar/lis.jpg',
		email: 'hehaowen.cn@outlook.com',
		homepage: 'https://hehaowen.com.cn/',
	},
	copyright: {
		abbr: 'CC BY-NC-SA 4.0',
		name: '署名-非商业性使用-相同方式共享 4.0 国际',
		url: 'https://creativecommons.org/licenses/by-nc-sa/4.0/deed.zh-hans',
	},
	favicon: 'https://img.hehaowen.com.cn/image/avatar/%E5%8B%87%E5%A4%AA.png',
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
