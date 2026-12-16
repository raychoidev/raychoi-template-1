import { readdirSync, readFileSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"

/**
 * "모든 쓰기는 lib/action.ts 래퍼를 거친다" 원칙의 안전망.
 * "use server" 파일의 모든 export는 공개 POST 엔드포인트가 된다. 래퍼 없이 export된 함수는
 * 인증·검증 없이 호출될 수 있으므로, 새로 추가될 때 테스트가 막는다.
 */
const featuresDir = path.resolve(import.meta.dirname, "../features")
const actionFiles = readdirSync(featuresDir, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => path.join(featuresDir, entry.name, "actions.ts"))
  .filter((file) => {
    try {
      return readFileSync(file, "utf8").includes('"use server"')
    } catch {
      return false
    }
  })

describe("Server Action 파일", () => {
  it("검사 대상이 존재한다", () => expect(actionFiles.length).toBeGreaterThan(0))

  for (const file of actionFiles) {
    const source = readFileSync(file, "utf8")
    const name = path.relative(featuresDir, file)

    it(`${name}: export는 모두 userAction/publicAction/adminAction 래퍼로 만든다`, () => {
      const exports = [...source.matchAll(/^export\s+(?:async\s+)?(?:const|function|let|class)\s+(\w+)/gm)]
      expect(exports.length).toBeGreaterThan(0)
      for (const [statement, exportName] of exports) {
        expect(statement, `${exportName}이(가) 래퍼 없이 export되었습니다`).toMatch(/^export\s+const\s+\w+/)
        const body = source.slice(source.indexOf(statement), source.indexOf(statement) + 200)
        expect(body, `${exportName}은 (user|public|admin)Action(...)으로 만들어야 합니다`).toMatch(
          /=\s*(user|public|admin)Action\(/,
        )
      }
    })

    it(`${name}: 파일 최상단이 "use server"`, () => {
      expect(source.trimStart().startsWith('"use server"')).toBe(true)
    })
  }
})
