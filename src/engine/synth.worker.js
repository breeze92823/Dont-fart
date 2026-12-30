import { render } from './synth.js'
self.onmessage = ({ data }) => {
  let out
  try {
    out = render(data.job)
  } catch (err) {
    console.warn('[synth]', data.job.id, err)
    out = new Float32Array(1)
  }
  self.postMessage({ key: data.key, out }, [out.buffer])
}
