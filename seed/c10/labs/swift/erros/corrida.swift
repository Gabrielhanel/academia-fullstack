class Contador { var n = 0 }                // classe mutável, não Sendable
let c = Contador()
func rodar() async {
    await withTaskGroup(of: Void.self) { g in
        for _ in 0..<10 { g.addTask { c.n += 1 } }   // captura de estado mutável compartilhado em tarefas concorrentes
    }
}
