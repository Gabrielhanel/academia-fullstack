import Foundation

// 1) Optionals
let env: String? = ProcessInfo.processInfo.environment["VARIAVEL_INEXISTENTE"]
print("optional nil -> \(env ?? "ausente"); map: \(env.map { $0.count } ?? -1); if let: ", terminator: "")
if let v = env { print(v) } else { print("sem valor") }
let numeros = ["1", "2", "x", "4"].compactMap { Int($0) }
print("compactMap: \(numeros); Int(\"x\") = \(String(describing: Int("x")))")
func exige(_ s: String?) throws -> Int { guard let s, let n = Int(s) else { throw Erro.invalido(s ?? "nil") }; return n }
enum Erro: Error { case invalido(String) }
do { _ = try exige("abc") } catch { print("throws: \(error)") }

// 2) Value types x reference types
struct Ponto { var x = 0 }
final class Caixa { var x = 0 }
var a = Ponto(); var b = a; b.x = 9
let c1 = Caixa(); let c2 = c1; c2.x = 9
print("struct copia: a.x=\(a.x) b.x=\(b.x); class compartilha: c1.x=\(c1.x)")

// 3) Enums com valores associados e switch exaustivo
enum Resultado { case ok(Int), falha(String) }
func descrever(_ r: Resultado) -> String { switch r { case .ok(let n): return "ok(\(n))"; case .falha(let m): return "falha(\(m))" } }
print(descrever(.ok(5)), descrever(.falha("x")))

// 4) async/await, tasks, actors
actor Contador { private(set) var n = 0; func inc() { n += 1 } }
func trabalho(_ ms: Int, _ v: Int) async -> Int { try? await Task.sleep(for: .milliseconds(ms)); return v }
let relogio = ContinuousClock()
var t = await relogio.measure { for i in 0..<10 { _ = await trabalho(100, i) } }
print("sequencial 10x100ms: \(Int(t.components.seconds * 1000 + t.components.attoseconds / 1_000_000_000_000_000)) ms")
t = await relogio.measure { await withTaskGroup(of: Int.self) { g in for i in 0..<10 { g.addTask { await trabalho(100, i) } }; for await _ in g {} } }
print("TaskGroup 10x100ms: \(Int(t.components.seconds * 1000 + t.components.attoseconds / 1_000_000_000_000_000)) ms")
let cont = Contador()
await withTaskGroup(of: Void.self) { g in for _ in 0..<1000 { g.addTask { for _ in 0..<100 { await cont.inc() } } } }
print("actor: 1000 tasks x 100 incrementos = \(await cont.n) (esperado 100000)")

// 5) cancelamento cooperativo
let tarefa = Task { () -> String in
    do { try await Task.sleep(for: .seconds(5)); return "terminou" } catch { return "cancelada: \(error is CancellationError)" }
}
try? await Task.sleep(for: .milliseconds(50)); tarefa.cancel()
print("Task: \(await tarefa.value)")
