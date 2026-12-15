import { Command } from '@commander-js/extra-typings'
import { resolve } from 'path'
import { noProblemDirsMessage } from '../lib/helpers'
import { lintDirectories } from '../lib/lint'
import { formatLintIssue, formatLintPassed, printLintResults } from '../lib/lint-report'
import tui from '../lib/tui'

export { formatLintIssue, formatLintPassed, printLintResults }

export const lintCmd = new Command('lint')
    .summary('Lint a problem directory')

    .option('-d, --directory <directory>', 'problem directory', '.')
    .option('-v, --verbose', 'show all validations, including passed checks')

    .action(async ({ directory, verbose }) => {
        await tui.section(`Linting ${tui.hyperlink(resolve(directory))}`, async () => {
            const results = await lintDirectories([directory], { verbose })
            if (results.length === 0) throw new Error(noProblemDirsMessage)
            const { hasError } = printLintResults(results, { verbose })
            if (hasError) {
                process.exitCode = 1
            }
        })
    })