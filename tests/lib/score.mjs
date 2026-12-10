/** Types the four criteria into the number boxes of a recitation form or drawer. */
export async function rate(scope, [m = 50, t = 25, k = 15, c = 10] = []) {
  for (const [name, v] of [['الحفظ', m], ['التجويد', t], ['مخارج الحروف', k], ['الالتزام', c]]) {
    await scope.getByRole('textbox', { name, exact: true }).fill(String(v));
  }
}
