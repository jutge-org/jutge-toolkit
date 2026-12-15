import chalk from 'chalk'
import { resolve } from 'path'
import type { LintIssue, LintPassed, LintResult } from './lint'
import tui from './tui'

export function formatLintIssue(issue: LintIssue): string {
    const pathPart = issue.path ? chalk.gray(`${issue.path.padEnd(20, ' ')}`) : ' '.repeat(20)
    const prefix =
        issue.severity === 'error'
            ? chalk.red('×')
            : issue.severity === 'warning'
              ? chalk.yellow('⚠️')
              : chalk.blue('💡')
    return `${prefix} ${pathPart} ${issue.code}: ${issue.message}`
}

export function formatLintPassed(passed: LintPassed): string {
    const pathPart = passed.path ? chalk.gray(`${passed.path.padEnd(20, ' ')}`) : ' '.repeat(20)
    return `${chalk.green('✓')} ${pathPart} ${passed.code}: ${passed.message}`
}

export function printLintResults(
    results: LintResult[],
    options?: { verbose?: boolean },
): { hasError: boolean; warningCount: number } {
    const verbose = options?.verbose ?? false
    let hasError = false
    let warningCount = 0
    for (const result of results) {
        const errors = result.issues.filter((i) => i.severity === 'error')
        const warnings = result.issues.filter((i) => i.severity === 'warning')
        if (errors.length > 0) hasError = true
        warningCount += warnings.length

        if (verbose && result.passed?.length) {
            for (const p of result.passed) {
                tui.print(formatLintPassed(p))
            }
        }
        const errorsAndWarnings = result.issues.filter((i) => i.severity !== 'suggestion')
        const suggestions = result.issues.filter((i) => i.severity === 'suggestion')
        if (errorsAndWarnings.length === 0) {
            tui.success(`✅ No issues found in ${tui.hyperlink(resolve(result.directory))}`)
        } else {
            for (const issue of errorsAndWarnings) {
                tui.print(formatLintIssue(issue))
            }
            tui.error(
                `❌ ${errorsAndWarnings.length} issue(s) found in ${tui.hyperlink(resolve(result.directory))}`,
            )
        }
        for (const issue of suggestions) {
            tui.print(formatLintIssue(issue))
        }
    }

    if (results.length > 1) {
        tui.print()
        const totalErrors = results.reduce((s, r) => s + r.issues.filter((i) => i.severity === 'error').length, 0)
        const totalWarnings = results.reduce((s, r) => s + r.issues.filter((i) => i.severity === 'warning').length, 0)
        if (totalErrors > 0 || totalWarnings > 0) {
            tui.gray(`Total: ${totalErrors} error(s), ${totalWarnings} warning(s) across ${results.length} problem(s)`)
        }
    }

    return { hasError, warningCount }
}