// Every folder in ../examples is one law's video.
export const examples = Object.keys(import.meta.glob('../examples/*/index.tsx'))
  .map(path => path.split('/').at(-2)!)
  .sort()
  .map(id => ({ id, name: id, kind: 'Scene', group: 'Laws', note: '' }))
export const groups = ['Laws']
