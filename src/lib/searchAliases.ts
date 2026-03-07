const MAX_GENERATED_ALIASES = 24

const sanitize = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

const collapseRepeatedLetters = (value: string) =>
  value.replace(/(.)\1+/g, '$1')

const reduceVowels = (value: string) =>
  value
    .split(' ')
    .map((word) => {
      if (word.length <= 2) return word
      const [firstChar, ...rest] = word
      return `${firstChar}${rest.join('').replace(/[aeiou]/g, '')}`
    })
    .join(' ')
    .trim()

const phoneticPairs: Array<[string, string]> = [
  ['ph', 'f'],
  ['w', 'v'],
  ['oo', 'u'],
  ['aa', 'a'],
  ['ee', 'i'],
  ['sh', 's'],
  ['chh', 'ch'],
  ['kh', 'k'],
  ['bh', 'b'],
]

function replaceToken(value: string, from: string, to: string) {
  return value.replace(new RegExp(from, 'g'), to)
}

export function generateSearchAliases(
  name: string,
  manualAliases: string[] = [],
): string[] {
  const normalizedName = sanitize(name)
  if (!normalizedName) return []

  const aliases = new Set<string>()
  const add = (candidate: string) => {
    const normalizedCandidate = sanitize(candidate)
    if (!normalizedCandidate) return
    aliases.add(normalizedCandidate)
  }

  add(normalizedName)
  add(normalizedName.replace(/\s/g, ''))
  add(collapseRepeatedLetters(normalizedName))
  add(reduceVowels(normalizedName))

  for (const [a, b] of phoneticPairs) {
    add(replaceToken(normalizedName, a, b))
    add(replaceToken(normalizedName, b, a))
  }

  for (const alias of manualAliases) {
    add(alias)
  }

  return [...aliases].slice(0, MAX_GENERATED_ALIASES)
}
