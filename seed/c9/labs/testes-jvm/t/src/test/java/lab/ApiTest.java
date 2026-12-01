package lab;
import static io.restassured.RestAssured.given;
import static org.hamcrest.Matchers.*;
import io.restassured.RestAssured;
import org.junit.jupiter.api.*;

class ApiTest {
    static ApiServidor api;
    @BeforeAll static void sobe() throws Exception {
        api = new ApiServidor(0); api.iniciar();
        RestAssured.baseURI = "http://127.0.0.1"; RestAssured.port = api.porta();
    }
    @AfterAll static void desce() { api.parar(); }

    @Test void saudeResponde200() {
        given().when().get("/saude").then().statusCode(200).contentType("application/json").body("status", equalTo("UP"));
    }
    @Test void totalComDescontoVip() {
        given().queryParam("subtotal", 12000).queryParam("vip", true).when().get("/carrinhos/total")
            .then().statusCode(200).body("percentual", equalTo(15)).body("total", equalTo(10200)).body("subtotal", equalTo(12000));
    }
    @Test void semVipSemDescontoAbaixoDoLimite() {
        given().queryParam("subtotal", 9999).when().get("/carrinhos/total").then().statusCode(200).body("total", equalTo(9999));
    }
    @Test void subtotalInvalidoRetorna400() {
        given().queryParam("subtotal", "abc").when().get("/carrinhos/total").then().statusCode(400).body("erro", containsString("inválido"));
        given().queryParam("subtotal", -5).when().get("/carrinhos/total").then().statusCode(400);
    }
    @Test void rotaInexistenteRetorna404() {
        given().when().get("/nada").then().statusCode(404);
    }
}
