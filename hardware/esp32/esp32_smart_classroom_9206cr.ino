#include <WiFi.h>
#include <WebServer.h>
#include <HTTPClient.h>

const char* WIFI_SSID     = "SmartClass";
const char* WIFI_PASSWORD = "SmartClass123";

const char* BACKEND_HOST  = "192.168.137.1";
const int   BACKEND_PORT  = 8080;

const char* DEVICE_ID     = "ESP32-9206CR";
const char* CLASSROOM     = "9206CR";
const int   FLOOR_NUM     = 2;
const char* DEVICE_TYPE   = "ESP32";

const int PIN_RELAY_1      = 25;
const int PIN_RELAY_2      = 26;
const int PIN_LED_BUILTIN  = 2;
const int PIN_TOUCH_BUTTON = 27;

int lastTouchReading = LOW;
unsigned long lastTouchDebounceTime = 0;
const unsigned long TOUCH_DEBOUNCE_DELAY_MS = 250;

const int RELAY_ON_LEVEL  = LOW;
const int RELAY_OFF_LEVEL = HIGH;

bool stateRelay1 = false;
bool stateRelay2 = false;

bool isConnectedToBackend = false;
unsigned long lastLedBlinkTime = 0;
bool ledBlinkState = false;

void updateLedIndicator() {
  if (isConnectedToBackend) {
    digitalWrite(PIN_LED_BUILTIN, HIGH);
  } else {
    unsigned long now = millis();
    if (now - lastLedBlinkTime >= 400) {
      lastLedBlinkTime = now;
      ledBlinkState = !ledBlinkState;
      digitalWrite(PIN_LED_BUILTIN, ledBlinkState ? HIGH : LOW);
    }
  }
}

WebServer server(80);

unsigned long lastHeartbeatTime = 0;
const unsigned long HEARTBEAT_INTERVAL_MS = 10000;

void setRelay1(bool turnOn) {
  stateRelay1 = turnOn;
  digitalWrite(PIN_RELAY_1, turnOn ? RELAY_ON_LEVEL : RELAY_OFF_LEVEL);
  Serial.print("[HARDWARE] Relay 1 (Fan 1 / GPIO 25) set to: ");
  Serial.println(turnOn ? "ON (LOW)" : "OFF (HIGH)");
}

void setRelay2(bool turnOn) {
  stateRelay2 = turnOn;
  digitalWrite(PIN_RELAY_2, turnOn ? RELAY_ON_LEVEL : RELAY_OFF_LEVEL);
  Serial.print("[HARDWARE] Relay 2 (Light 1 / GPIO 26) set to: ");
  Serial.println(turnOn ? "ON (LOW)" : "OFF (HIGH)");
}

void setAllRelaysOff() {
  setRelay1(false);
  setRelay2(false);
  Serial.println("[HARDWARE] Master Shutoff Executed: Both Relays OFF");
}

void notifyBackendOfTouchOverride() {
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("[TOUCH] WiFi not connected, skipping backend sync.");
    return;
  }

  HTTPClient http;
  String url = "http://" + String(BACKEND_HOST) + ":" + String(BACKEND_PORT) + "/api/classrooms/9206CR/curfew/touch-override";

  http.begin(url);
  http.addHeader("Content-Type", "application/json");

  String payload = "{";
  payload += "\"deviceId\":\"" + String(DEVICE_ID) + "\",";
  payload += "\"classroom\":\"" + String(CLASSROOM) + "\",";
  payload += "\"relays\":{";
  payload += "\"1\":\"" + String(stateRelay1 ? "ON" : "OFF") + "\",";
  payload += "\"2\":\"" + String(stateRelay2 ? "ON" : "OFF") + "\"";
  payload += "}";
  payload += "}";

  int httpCode = http.POST(payload);
  Serial.print("[TOUCH BUTTON] Backend 1-Hour Override Synced! Code: ");
  Serial.println(httpCode);

  http.end();
}

void checkTouchButton() {
  int reading = digitalRead(PIN_TOUCH_BUTTON);

  if (reading == HIGH && lastTouchReading == LOW && (millis() - lastTouchDebounceTime > TOUCH_DEBOUNCE_DELAY_MS)) {
    lastTouchDebounceTime = millis();
    Serial.println();
    Serial.println("==========================================");
    Serial.println("[TOUCH SENSOR] 🔴 Red Touch Button Tapped (GPIO 27)!");

    if (!stateRelay1 && !stateRelay2) {
      setRelay1(true);
      setRelay2(true);
      Serial.println("[TOUCH SENSOR] Relays Energized (ON) -> 1-Hour Override Active");
    } else {

      setAllRelaysOff();
      Serial.println("[TOUCH SENSOR] Toggled OFF -> Manual Early Shutoff Executed");
    }
    Serial.println("==========================================");

    notifyBackendOfTouchOverride();
  }

  lastTouchReading = reading;
}

void registerWithBackend() {
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("[REGISTRATION] Error: WiFi not connected");
    return;
  }

  Serial.println("Registering device with backend...");
  HTTPClient http;
  String url = "http://" + String(BACKEND_HOST) + ":" + String(BACKEND_PORT) + "/api/devices/register";

  http.begin(url);
  http.addHeader("Content-Type", "application/json");

  String payload = "{";
  payload += "\"deviceId\":\"" + String(DEVICE_ID) + "\",";
  payload += "\"classroom\":\"" + String(CLASSROOM) + "\",";
  payload += "\"floor\":" + String(FLOOR_NUM) + ",";
  payload += "\"ip\":\"" + WiFi.localIP().toString() + "\",";
  payload += "\"deviceType\":\"" + String(DEVICE_TYPE) + "\"";
  payload += "}";

  int httpCode = http.POST(payload);

  if (httpCode == 200 || httpCode == 201) {
    isConnectedToBackend = true;
    Serial.println("Device registration successful (Blue LED -> STEADY ON)");
    Serial.print("Backend response code: ");
    Serial.println(httpCode);
  } else {
    isConnectedToBackend = false;
    Serial.print("[REGISTRATION] Warning: Failed to register with backend. Code: ");
    Serial.println(httpCode);
    Serial.print("Target URL was: ");
    Serial.println(url);
  }

  http.end();
}

void sendHeartbeat() {
  if (WiFi.status() != WL_CONNECTED) {
    isConnectedToBackend = false;
    return;
  }

  HTTPClient http;
  String url = "http://" + String(BACKEND_HOST) + ":" + String(BACKEND_PORT) + "/api/devices/heartbeat";

  http.begin(url);
  http.addHeader("Content-Type", "application/json");

  String payload = "{";
  payload += "\"deviceId\":\"" + String(DEVICE_ID) + "\",";
  payload += "\"ip\":\"" + WiFi.localIP().toString() + "\"";
  payload += "}";

  int httpCode = http.POST(payload);
  if (httpCode > 0) {
    isConnectedToBackend = true;
  } else {
    isConnectedToBackend = false;
    Serial.print("[HEARTBEAT] Warning: Missed backend heartbeat ack (code: ");
    Serial.print(httpCode);
    Serial.println(")");
  }

  http.end();
}

void handleGetStatus() {
  String json = "{";
  json += "\"deviceId\":\"" + String(DEVICE_ID) + "\",";
  json += "\"classroom\":\"" + String(CLASSROOM) + "\",";
  json += "\"online\":true,";
  json += "\"relays\":{";
  json += "\"1\":\"" + String(stateRelay1 ? "ON" : "OFF") + "\",";
  json += "\"2\":\"" + String(stateRelay2 ? "ON" : "OFF") + "\"";
  json += "}";
  json += "}";

  server.send(200, "application/json", json);
}

void handleGetRelay1() {
  String json = "{\"relay\":1,\"name\":\"Fan 1\",\"gpio\":25,\"state\":\"" + String(stateRelay1 ? "ON" : "OFF") + "\"}";
  server.send(200, "application/json", json);
}

void handleGetRelay2() {
  String json = "{\"relay\":2,\"name\":\"Light 1\",\"gpio\":26,\"state\":\"" + String(stateRelay2 ? "ON" : "OFF") + "\"}";
  server.send(200, "application/json", json);
}

void handleRelay1On() {
  setRelay1(true);
  String json = "{\"relay\":1,\"state\":\"ON\",\"gpio\":25,\"level\":\"LOW\"}";
  server.send(200, "application/json", json);
}

void handleRelay1Off() {
  setRelay1(false);
  String json = "{\"relay\":1,\"state\":\"OFF\",\"gpio\":25,\"level\":\"HIGH\"}";
  server.send(200, "application/json", json);
}

void handleRelay2On() {
  setRelay2(true);
  String json = "{\"relay\":2,\"state\":\"ON\",\"gpio\":26,\"level\":\"LOW\"}";
  server.send(200, "application/json", json);
}

void handleRelay2Off() {
  setRelay2(false);
  String json = "{\"relay\":2,\"state\":\"OFF\",\"gpio\":26,\"level\":\"HIGH\"}";
  server.send(200, "application/json", json);
}

void handleAllOff() {
  setAllRelaysOff();
  String json = "{\"action\":\"all-off\",\"relays\":{\"1\":\"OFF\",\"2\":\"OFF\"}}";
  server.send(200, "application/json", json);
}

void handleNotFound() {
  server.send(404, "application/json", "{\"error\":\"NOT_FOUND\"}");
}

void setup() {
  Serial.begin(115200);
  delay(500);

  Serial.println();
  Serial.println("==========================================");
  Serial.print("Booting ");
  Serial.println(DEVICE_ID);
  Serial.println("Initializing relays...");

  pinMode(PIN_RELAY_1, OUTPUT);
  pinMode(PIN_RELAY_2, OUTPUT);
  pinMode(PIN_LED_BUILTIN, OUTPUT);
  pinMode(PIN_TOUCH_BUTTON, INPUT);
  digitalWrite(PIN_RELAY_1, RELAY_OFF_LEVEL);
  digitalWrite(PIN_RELAY_2, RELAY_OFF_LEVEL);
  digitalWrite(PIN_LED_BUILTIN, LOW);
  stateRelay1 = false;
  stateRelay2 = false;

  Serial.println("Relay 1 = OFF");
  Serial.println("Relay 2 = OFF");
  Serial.println("Touch Override Button = Ready (GPIO 27)");
  Serial.println("==========================================");

  Serial.print("Connecting to WiFi: ");
  Serial.println(WIFI_SSID);

  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);

  int attempts = 0;
  while (WiFi.status() != WL_CONNECTED && attempts < 30) {
    digitalWrite(PIN_LED_BUILTIN, (attempts % 2 == 0) ? HIGH : LOW);
    delay(300);
    Serial.print(".");
    attempts++;
  }
  Serial.println();

  if (WiFi.status() == WL_CONNECTED) {
    Serial.println("WiFi connected");
    Serial.print("ESP32 IP: ");
    Serial.println(WiFi.localIP());
  } else {
    Serial.println("[WIFI] Warning: Could not connect to hotspot yet. Will retry in loop.");
  }

  server.on("/status", HTTP_GET, handleGetStatus);
  server.on("/relay/1", HTTP_GET, handleGetRelay1);
  server.on("/relay/2", HTTP_GET, handleGetRelay2);
  server.on("/relay/1/on", HTTP_POST, handleRelay1On);
  server.on("/relay/1/off", HTTP_POST, handleRelay1Off);
  server.on("/relay/2/on", HTTP_POST, handleRelay2On);
  server.on("/relay/2/off", HTTP_POST, handleRelay2Off);
  server.on("/all-off", HTTP_POST, handleAllOff);
  server.onNotFound(handleNotFound);

  server.enableCORS(true);

  Serial.println("Starting hardware API...");
  server.begin();
  Serial.println("Hardware API ready");

  if (WiFi.status() == WL_CONNECTED) {
    registerWithBackend();
  }

  lastHeartbeatTime = millis();
}

void loop() {

  server.handleClient();

  checkTouchButton();

  updateLedIndicator();

  unsigned long now = millis();
  if (now - lastHeartbeatTime >= HEARTBEAT_INTERVAL_MS) {
    lastHeartbeatTime = now;

    if (WiFi.status() == WL_CONNECTED) {
      sendHeartbeat();
    } else {
      isConnectedToBackend = false;
      Serial.println("[WIFI] Connection lost. Attempting reconnection...");
      WiFi.reconnect();
    }
  }
}
