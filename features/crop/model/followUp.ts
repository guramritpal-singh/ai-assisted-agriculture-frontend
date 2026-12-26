import type { Task } from './types';

/** A task made by an expert's answer to the farmer's question, not by the crop's guide. */
export const isFollowUp = (task: Task) => task.kind === 'follow_up';

/** A this-week task made from a point of PAU's weekly bulletin. It has no guide task behind it either. */
export const isBulletinTask = (task: Task) => task.kind === 'bulletin';

/** A guide task, which sits in a stage. Follow-up and bulletin tasks are listed on their own. */
export const isStageTask = (task: Task): task is Task & { stage: string } => !isFollowUp(task) && !isBulletinTask(task);
