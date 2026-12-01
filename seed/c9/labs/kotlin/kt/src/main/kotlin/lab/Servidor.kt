package lab

import io.ktor.http.*
import io.ktor.server.application.*
import io.ktor.server.engine.*
import io.ktor.server.netty.*
import io.ktor.server.response.*
import io.ktor.server.routing.*
import kotlinx.coroutines.delay

fun main() {
    val inicio = System.currentTimeMillis()
    embeddedServer(Netty, port = 28600, host = "127.0.0.1") {
        routing {
            get("/publico/ping") { call.respondText("""{"ok":true,"thread":"${Thread.currentThread().name}"}""", ContentType.Application.Json) }
            get("/publico/espera") { val ms = call.request.queryParameters["ms"]?.toLong() ?: 100L; delay(ms); call.respondText("""{"esperou":$ms}""", ContentType.Application.Json) }      // suspende: não bloqueia a thread
            get("/publico/bloqueia") { val ms = call.request.queryParameters["ms"]?.toLong() ?: 100L; Thread.sleep(ms); call.respondText("""{"bloqueou":$ms}""", ContentType.Application.Json) }   // BLOQUEIA uma thread do servidor
        }
    }.start(wait = false)
    println("Ktor/Netty no ar em ${System.currentTimeMillis() - inicio} ms depois do início do main (JVM em execução há ${java.lang.management.ManagementFactory.getRuntimeMXBean().uptime} ms)")
    Thread.currentThread().join()
}
