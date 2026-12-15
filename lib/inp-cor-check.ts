import { glob, stat } from 'fs/promises'
import { join } from 'path'

export type InpCorCoherenceProblem =
    | { kind: 'missing_cor'; inpFile: string }
    | { kind: 'cor_not_newer'; inpFile: string; corFile: string }

/** Each .inp must have a .cor; each .cor must be newer than its .inp. */
export async function findInpCorCoherenceProblems(directory: string): Promise<InpCorCoherenceProblem[]> {
    const inpFiles = await Array.fromAsync(glob('*.inp', { cwd: directory }))
    const corFiles = await Array.fromAsync(glob('*.cor', { cwd: directory }))
    const corBases = new Set(corFiles.map((f) => f.replace(/\.cor$/, '')))
    const problems: InpCorCoherenceProblem[] = []

    for (const inpFile of inpFiles) {
        const base = inpFile.replace(/\.inp$/, '')
        if (!corBases.has(base)) {
            problems.push({ kind: 'missing_cor', inpFile })
            continue
        }

        const inpPath = join(directory, inpFile)
        const corPath = join(directory, `${base}.cor`)
        const inpMtimeMs = (await stat(inpPath)).mtimeMs
        const corMtimeMs = (await stat(corPath)).mtimeMs
        if (corMtimeMs <= inpMtimeMs) {
            problems.push({ kind: 'cor_not_newer', inpFile, corFile: `${base}.cor` })
        }
    }

    return problems
}