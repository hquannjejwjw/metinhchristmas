# Metịnh Christmas 3D – Multiplayer Server (Co-op & Online Race)

Máy chủ WebSocket (Node.js) đồng bộ thời gian thực cho **Chế độ Đồng Đội (Co-op)** và **Chế độ Đua Online (Map Riêng)** của `game_3d.html`.

## Cài đặt & Chạy Server

Yêu cầu: **Node.js 18+**

```bash
cd server
npm install
npm start
```

Server mặc định chạy tại:
- WebSocket: `ws://localhost:8080`
- HTTP (mở trực tiếp game): `http://localhost:8080/game_3d.html`

Có thể đổi cổng bằng biến môi trường:
```bash
PORT=9000 npm start
```

## Chạy kiểm thử tự động

```bash
node server/test_multiplayer.js
```
