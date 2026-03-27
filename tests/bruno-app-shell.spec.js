const fs = require('fs');
const path = require('path');

describe('Bruno app shell', () => {
  test('exports Main and includes a stable app-shell marker for external automation', () => {
    const source = fs.readFileSync(
      path.join(__dirname, '..', 'packages', 'bruno-app', 'src', 'index.js'),
      'utf8'
    );

    expect(source).toContain('export const Main');
    expect(source).toContain('data-testid="bruno-app-shell"');
  });
});
