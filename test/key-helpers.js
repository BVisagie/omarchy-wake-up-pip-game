export function controls(p) {
  const press = (key) => p.keyboard.press(key)
  async function move(dx, dy) {
    for (let i = 0; i < Math.abs(dx); i++) await press(dx > 0 ? 'ArrowRight' : 'ArrowLeft')
    for (let i = 0; i < Math.abs(dy); i++) await press(dy > 0 ? 'ArrowDown' : 'ArrowUp')
  }
  async function focus(action) {
    for (let i = 0; i < 4; i++) {
      const count = await p.locator('button.focus').count()
      if (count) {
        const attrs = await p.locator('button.focus').getAttribute('data-action')
        if (attrs === action) return
        const tray = attrs.startsWith('pick-')
        if (tray === action.startsWith('pick-')) {
          for (let j = 0; j < 20; j++) {
            await press('ArrowRight')
            if ((await p.locator('button.focus').getAttribute('data-action')) === action) return
          }
        }
      }
      await press('Tab')
    }
    throw Error('Could not focus ' + action)
  }
  async function activate(action) {
    await focus(action)
    await press('Enter')
  }
  const check = async (k) => p.locator('#box[data-mode="' + k + '"]').waitFor()
  return { press, move, focus, activate, check }
}
