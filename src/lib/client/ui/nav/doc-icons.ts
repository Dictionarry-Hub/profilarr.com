import Activity from '@lucide/svelte/icons/activity';
import CircleQuestionMark from '@lucide/svelte/icons/circle-question-mark';
import FlaskConical from '@lucide/svelte/icons/flask-conical';
import GitPullRequest from '@lucide/svelte/icons/git-pull-request';
import Hammer from '@lucide/svelte/icons/hammer';
import Heart from '@lucide/svelte/icons/heart';
import Rocket from '@lucide/svelte/icons/rocket';
import Send from '@lucide/svelte/icons/send';
import SquareTerminal from '@lucide/svelte/icons/square-terminal';
import Users from '@lucide/svelte/icons/users';

// Sidebar icons for top-level docs pages, keyed by slug. Pages without one
// render label only.
export const docIcons: Record<string, typeof Rocket> = {
	'quick-start': Rocket,
	'installation': SquareTerminal,
	'build': Hammer,
	'deploy': Send,
	'test': FlaskConical,
	'monitoring': Activity,
	'faq': CircleQuestionMark,
	'community': Users,
	'contributing': GitPullRequest,
	'sponsor': Heart
};
