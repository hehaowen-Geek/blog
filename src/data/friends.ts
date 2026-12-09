import { myFeed } from '../../blog.config'
import directory from './friend-directory.json'

export interface Friend {
	author: string
	link: string
	title?: string
	sitenick?: string
	desc?: string
	icon?: string
	avatar?: string
	feed?: string
}

export default directory.map((group, index) => ({
	...group,
	entries: index === 0 ? [myFeed, ...group.entries] as Friend[] : group.entries as Friend[],
}))
