import { writeFile } from 'fs-extra';
import { html } from '../../html';

;(async () => {
  const html_ = await html({})

  await writeFile('public/index.html', html_)
})()
