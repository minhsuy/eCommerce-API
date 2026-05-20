# 🚀 Multi-Vendor eCommerce API (NestJS Enterprise Architecture)

[![NestJS](https://img.shields.io/badge/nestjs-%23E0234E.svg?style=for-the-badge&logo=nestjs&logoColor=white)](https://nestjs.com/)
[![TypeScript](https://img.shields.io/badge/typescript-%23007ACC.svg?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-316192?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Prisma](https://img.shields.io/badge/Prisma-39827F?style=for-the-badge&logo=Prisma&logoColor=white)](https://www.prisma.io/)
[![Redis](https://img.shields.io/badge/redis-%23DD0031.svg?style=for-the-badge&logo=redis&logoColor=white)](https://redis.io/)
[![BullMQ](https://img.shields.io/badge/BullMQ-orange?style=for-the-badge&logo=bull&logoColor=white)](https://bullmq.io/)

Một hệ thống backend eCommerce đa nhà bán hàng (Multi-vendor) hoàn chỉnh, hiệu năng cao và có tính bảo mật cực kỳ nghiêm ngặt. Dự án được phát triển bằng **NestJS (v11)** kết hợp với **Prisma ORM**, **PostgreSQL**, **Redis Cache**, và **BullMQ**, hướng đến mục tiêu đáp ứng các nghiệp vụ thương mại điện tử thực tế như xử lý đồng thời, thanh toán tự động, phân quyền động dựa trên route (Dynamic RBAC) và đặt hàng tách nhỏ đơn (Split Orders).

---

## 📌 Features

### 🔐 Authentication & Authorization
* **JWT Access & Refresh Token Rotation**: Đăng nhập đa thiết bị (`Device` tracking), cấp phát access token ngắn hạn và tự động xoay vòng refresh token dài hạn để chống giả mạo.
* **Two-Factor Authentication (2FA)**: Hỗ trợ kích hoạt bảo mật 2 lớp qua ứng dụng Authenticator (Google Authenticator) bằng cơ chế mã hóa **TOTP (Time-Based One-Time Password)** hoặc mã OTP dự phòng qua email.
* **OTP Email Verification**: Tự động tạo và gửi mã OTP xác thực đăng ký tài khoản, đăng nhập 2FA, quên mật khẩu và vô hiệu hóa 2FA thông qua cổng **Resend API**.
* **Google OAuth 2.0**: Tích hợp luồng đăng nhập nhanh bằng tài khoản Google.
* **Cronjob Token Cleanup**: Hệ thống lên lịch tự động (`NestJS Schedule`) xóa bỏ các Refresh Token đã hết hạn khỏi database vào lúc nửa đêm hàng ngày.

### 🛡️ Dynamic RBAC (Role-Based Access Control)
* **Dynamic Route Introspection & Seeding**: Tự động quét toàn bộ router stack của ứng dụng Express/NestJS, tự đồng bộ hóa (tạo mới/xóa bỏ) danh sách Permission trực tiếp vào DB khi chạy script.
* **Fine-Grained Permissions Guard**: Phân quyền chi tiết tới từng HTTP Method và endpoint path. Người dùng chỉ được truy cập nếu Role của họ sở hữu permission tương ứng.
* **Caching Layer**: Cache lại toàn bộ danh sách permissions của user thông qua **Redis Labs** giúp tối ưu hóa thời gian xử lý phân quyền của API xuống dưới vài mili-giây.

### 🛒 Cart & Order Management
* **Partial Checkout**: Hỗ trợ khách hàng lựa chọn một vài sản phẩm cụ thể trong giỏ hàng để tiến hành thanh toán thay vì mua toàn bộ giỏ.
* **Shopee-style Split Orders**: Tự động gom nhóm các SKU theo từng Vendor/Seller để tách thành các đơn hàng độc lập (`Order`) thuộc về các Shop khác nhau nhưng chia sẻ chung một phiên thanh toán (`Payment`).
* **Pessimistic Locking (`FOR UPDATE`)**: Sử dụng khóa hàng ghi (row-level lock) trong cơ sở dữ liệu khi cập nhật kho nhằm ngăn chặn hoàn toàn hiện tượng bán quá số lượng thực tế (Overselling / Race Conditions) khi có nhiều luồng checkout đồng thời.
* **Immutable Snapshotting**: Khi đặt hàng, hệ thống chụp lại trạng thái sản phẩm lúc đó (`ProductSKUSnapshot` chứa giá bán, hình ảnh, thông dịch đa ngôn ngữ) giúp lịch sử đơn hàng không bị ảnh hưởng khi sản phẩm thay đổi thông tin trong tương lai.

### 💳 Payment Integration & Webhook Deduplication
* **SePay Webhook Integration**: Tự động lắng nghe và cập nhật trạng thái đơn hàng khi có biến động số dư ngân hàng qua Webhook.
* **Webhook Deduplication**: Hệ thống tự kiểm tra tính duy nhất của ID giao dịch để tránh xử lý trùng lặp giao dịch (Idempotency).
* **Payment Code Regex Matching**: Tự động trích xuất mã thanh toán dạng `DH-{paymentId}` trong nội dung giao dịch ngân hàng để đối chiếu chính xác đơn hàng cần thanh toán.
* **Delayed Cancel Workqueue**: Tích hợp hàng đợi **BullMQ** để trì hoãn 24 giờ. Nếu đơn hàng không được thanh toán trong 24h, worker sẽ tự động hoàn tác kho (restock SKU) và hủy đơn.

### 🌐 Internationalization (I18n) & Multi-language Content
* **Global Localization**: Dịch thông báo lỗi, phản hồi hệ thống dựa trên header `x-lang` hoặc query param `lang` sử dụng `nestjs-i18n`.
* **Database translation tables**: Lưu trữ thông tin dịch thuật đa ngôn ngữ (Tiếng Anh, Tiếng Việt, v.v...) cho các thực thể cốt lõi bao gồm sản phẩm (`ProductTranslation`), danh mục (`CategoryTranslation`), thương hiệu (`BrandTranslation`), và thông tin người dùng (`UserTranslation`).

### 💬 Realtime Chats
* **Websocket Gateway**: Phòng chat hỗ trợ thời gian thực thông qua công nghệ **Socket.io** (`/chats` namespace).

---

## 🛠️ Tech Stack

* **Core Framework**: [NestJS v11](https://nestjs.com/)
* **Language**: [TypeScript](https://www.typescriptlang.org/)
* **Database & ORM**: [PostgreSQL](https://www.postgresql.org/) & [Prisma ORM v7](https://www.prisma.io/)
* **Cache**: [@nestjs/cache-manager](https://www.npmjs.com/package/@nestjs/cache-manager) & [@keyv/redis](https://www.npmjs.com/package/@keyv/redis)
* **Job Queue**: [BullMQ](https://bullmq.io/) (`@nestjs/bullmq`)
* **Email gateway**: [Resend](https://resend.com/)
* **Security & Auth**: [bcrypt](https://www.npmjs.com/package/bcrypt), [JWT](https://jwt.io/), [otpauth](https://www.npmjs.com/package/otpauth) (TOTP/2FA), [nestjs-throttler](https://github.com/nestjs/throttler)
* **Validation**: [Zod v4](https://zod.dev/) & [nestjs-zod](https://github.com/risen7/nestjs-zod)
* **Realtime**: [Socket.io](https://socket.io/)
* **Documentation**: [Swagger / OpenAPI v3](https://swagger.io/)

---

## 📁 Project Structure

```text
src/
├── app.controller.ts
├── app.module.ts            # Nơi cấu hình toàn bộ Modules, Cache, Queue, Throttler, I18n
├── app.service.ts
├── main.ts                  # Điểm khởi chạy ứng dụng, cấu hình Swagger, Global validation
├── cronjobs/
│   └── remove-refresh-token.conjob.ts # Dọn dẹp định kỳ Refresh Tokens hết hạn lúc 0h
├── queue/
│   └── payment.consumer.ts  # Worker của BullMQ xử lý việc hủy hóa đơn hết hạn sau 24h
├── websocket/
│   └── chat.gateway.ts      # WebSocket Gateway xử lý kết nối realtime chats (/chats)
├── shared/                  # Thư mục dùng chung (Services, Guards, Decorators, Repositories)
│   ├── config.ts            # Cấu hình môi trường và validate chặt chẽ bằng Zod
│   ├── constants/           # Các hằng số hệ thống, tên Roles, trạng thái đơn hàng
│   ├── decorators/          # Custom decorators (@Public, @CurrentUser, @Roles, @UserAgent)
│   ├── dtos/                # DTO dùng chung cho toàn dự án
│   ├── email-templates/     # Template HTML gửi email OTP
│   ├── guards/              # Các chốt chặn bảo mật (AuthGuard, RolesGuard, PermissionsGuard, APIKeyGuard)
│   ├── repository/          # Share repositories truy vấn chéo giữa các modules (User, Role, Payment)
│   └── services/            # Shared services (PrismaService, EmailService, TokenService, 2FAService)
└── routes/                  # Chứa các Module nghiệp vụ (Business Logic)
    ├── auth/                # Đăng ký, đăng nhập credentials/Google, OTP, 2FA setup/disable
    ├── user/                # Quản lý người dùng dành cho Admin (CRUD, Soft Delete)
    ├── profile/             # Thông tin cá nhân, cập nhật profile, đổi mật khẩu
    ├── role/                # Quản lý chức vụ (Admin, Seller, Client) và gán quyền
    ├── permission/          # Quản lý quyền truy cập chi tiết của toàn hệ thống
    ├── product/             # Quản lý sản phẩm. Chia làm public view và management view
    ├── brand/               # Thương hiệu sản phẩm và bảng dịch thuật thương hiệu
    ├── category/            # Danh mục sản phẩm (hỗ trợ phân cấp cha-con nhiều cấp)
    ├── cart/                # Giỏ hàng cá nhân, kiểm tra tồn kho trực tiếp khi thêm/sửa
    ├── order/               # Tạo đơn hàng tách đơn tự động, khóa kho DB chống oversell
    └── payment/             # Nhận webhook SePay, xử lý khớp số tiền giao dịch và cập nhật đơn
```

### Chi tiết các Module chính:
1. **auth**: Xử lý logic phức tạp xung quanh phiên làm việc (device, ip, token rotation), xác thực 2FA.
2. **user**: Hỗ trợ soft delete bằng cách lưu cờ `deletedAt` và audit log `deletedById` để phục vụ audit.
3. **product**: Chia tách rõ ràng giữa `ProductService` (dành cho client đọc dữ liệu) và `ProductManageService` (dành cho quản lý kho/seller tạo sản phẩm). Hỗ trợ đồng bộ SKU (tự tạo mới SKU mới, cập nhật SKU hiện tại, soft-delete SKU bị xóa trong payload update).
4. **cart**: Giỏ hàng lưu trữ các SKU được chọn, gom nhóm theo nhà cung cấp khi lấy thông tin.
5. **order**: Thực hiện nghiệp vụ checkout nâng cao. Chụp ảnh snapshot sản phẩm phòng trường hợp giá cả hoặc thông tin bị thay đổi sau khi mua hàng.
6. **payment**: Tách biệt luồng thanh toán với đơn hàng để đảm bảo tính mở rộng cao (1 thanh toán có thể áp dụng cho nhiều đơn đặt hàng từ các seller khác nhau).

---

## 🏛️ Architecture

Dự án được xây dựng dựa trên mô hình **Modular Monolith** kết hợp kiến trúc phân lớp (**Layered Architecture**):

```mermaid
graph TD
    Client[Client / Swagger] --> Controller[Route Controller]
    Controller -->|Request Validation via Zod| Guard[Auth / Roles / Permissions Guard]
    Guard --> Service[Service Layer - Business Logic]
    Service -->|Shared Access| ShareRepo[Share Repository]
    Service -->|Module Specific| LocalRepo[Local Repository]
    LocalRepo --> Prisma[Prisma ORM Client]
    ShareRepo --> Prisma
    Prisma --> DB[(PostgreSQL Database)]
    Service -->|Trigger Background Jobs| Queue[BullMQ Order Queue]
    Queue --> Worker[BullMQ Worker / Consumer]
    Worker -->|Update Order Status| ShareRepo
```

### Các nguyên tắc thiết kế cốt lõi:
* **Controller Layer**: Chỉ nhận dữ liệu, kiểm tra tính hợp lệ qua `ZodValidationPipe` và trả ra dữ liệu được lọc qua `ZodSerializerInterceptor`.
* **Guard Layer**: Chặn và kiểm tra quyền truy cập ở cấp độ toàn cục thông qua 3 lớp: `AuthGuard` (xác thực token) -> `RolesGuard` (kiểm tra phân nhóm lớn) -> `PermissionsGuard` (kiểm tra quyền truy cập chính xác theo URL endpoint & Method).
* **Service Layer**: Nơi xử lý nghiệp vụ chính của hệ thống. Nghiêm cấm gọi trực tiếp Prisma Client mà phải thông qua Repository để cô lập việc truy vấn DB.
* **Repository Pattern**: Tách biệt truy vấn dữ liệu ra khỏi logic nghiệp vụ. Các module có Repository riêng, đồng thời tồn tại các `ShareRepository` ở thư mục `shared/` để trao đổi dữ liệu an toàn chéo module mà không gây vòng lặp vòng đời (Circular Dependency).
* **Database Transaction (`$transaction`)**: Mọi thao tác ghi dữ liệu phức tạp liên quan tới nhiều bảng (ví dụ: tạo đơn hàng, trừ kho, xóa giỏ hàng) đều được bọc trong một Prisma Transaction để đảm bảo tính nhất quán (ACID).

---

## 💾 Database Design

Sơ đồ quan hệ thực thể quan trọng của hệ thống eCommerce:

```mermaid
erDiagram
    Role ||--o{ User : has
    User ||--o{ Device : registers
    User ||--o{ RefreshToken : issues
    User ||--o{ CartItem : owns
    User ||--o{ Order : places
    User ||--o{ Review : writes
    User ||--o{ Websocket : connects
    Role }o--o{ Permission : assigns
    
    Product ||--o{ SKU : contains
    Product }o--o{ Category : belongs_to
    Product ||--|| Brand : manufactured_by
    Product ||--o{ ProductTranslation : translates
    
    Category ||--o{ Category : parent_child
    Category ||--o{ CategoryTranslation : translates
    Brand ||--o{ BrandTranslation : translates
    
    CartItem }o--|| SKU : selects
    
    Order ||--o{ ProductSKUSnapshot : stores
    Order }o--|| Payment : linked_to
    Order ||--o{ Review : has
    
    Review ||--o{ ReviewMedia : has
    
    PaymentTransaction }o--|| Payment : process_status
```

### Các quan hệ và thiết kế đặc thù:
* **User & Role**: Quan hệ 1-nhiều. Role sở hữu quan hệ nhiều-nhiều với Permission để tạo ra ma trận phân quyền động.
* **Product & SKU**: Một Product có thể có nhiều biến thể SKU (ví dụ: Màu sắc, Size) lưu trữ thông tin về giá và tồn kho riêng biệt. variants của Product được lưu dạng `Json` để lưu metadata cấu trúc thuộc tính.
* **Immutable Snapshot (`ProductSKUSnapshot`)**: Nhằm tránh việc thay đổi thông tin sản phẩm (như giá cả, tên sản phẩm) làm sai lệch doanh thu lịch sử, đơn hàng chỉ lưu liên kết đến bản ghi chụp lại trạng thái sản phẩm lúc mua.
* **Recursive Category**: Bảng `Category` tự liên kết chính nó (`parentCategoryId`) giúp xây dựng cây danh mục sản phẩm vô hạn cấp.
* **Payment & Order**: Thiết kế 1-n để hỗ trợ thanh toán dồn cho nhiều đơn hàng cùng lúc trong trường hợp khách hàng mua hàng từ nhiều shop khác nhau.

---

## 🔑 Authentication & Authorization Flow

### Luồng Đăng ký & Đăng nhập
```mermaid
sequenceDiagram
    autonumber
    actor Client
    participant AuthAPI as Auth Controller
    participant Service as Auth Service
    participant Email as Email Service
    participant DB as PostgreSQL
    
    Note over Client, Email: Luồng gửi mã OTP Đăng ký
    Client->>AuthAPI: POST /auth/send-otp { email, type: REGISTER }
    AuthAPI->>Service: createOtp(dto)
    Service->>DB: Kiểm tra email đã đăng ký chưa
    Service->>DB: Tạo mã OTP ngẫu nhiên & lưu (expires 5m)
    Service->>Email: Gửi email chứa mã OTP xác thực
    Email-->>Client: Người dùng nhận mã OTP qua hòm thư
    
    Note over Client, DB: Luồng hoàn tất Đăng ký
    Client->>AuthAPI: POST /auth/register { email, password, name, code }
    AuthAPI->>Service: register(registerDto)
    Service->>DB: Kiểm tra mã OTP hợp lệ & chưa hết hạn
    Service->>DB: Mã hóa mật khẩu (bcrypt) & Lưu User mới
    Service->>DB: Xóa OTP đã sử dụng
    DB-->>Client: Đăng ký tài khoản thành công!
```

### Luồng Đăng nhập nâng cao tích hợp 2FA (Google Authenticator)
```mermaid
sequenceDiagram
    autonumber
    actor Client
    participant AuthAPI as Auth Controller
    participant Service as Auth Service
    participant 2FA as TwoFactor Service
    participant DB as PostgreSQL
    
    Client->>AuthAPI: POST /auth/login { email, password, totpCode?, otpCode? }
    AuthAPI->>Service: login(loginDto)
    Service->>DB: Tìm User và Role liên kết
    Service->>Service: So khớp mật khẩu đã lưu
    alt 2FA đã kích hoạt (User có totpSecret)
        alt Cung cấp totpCode (Mã 6 số từ Google Authenticator)
            Service->>2FA: verify2FA(totpCode, secret)
        else Cung cấp otpCode (Mã khẩn cấp gửi qua email)
            Service->>DB: So khớp mã OTP trong bảng VerificationCode
        end
        Note over Service: Nếu xác thực không thành công -> Báo lỗi Unauthorized
    end
    Service->>DB: Lưu Thiết bị mới (userAgent, IP)
    Service->>DB: Lưu Refresh Token mới liên kết với thiết bị
    Service-->>Client: Trả về { accessToken, refreshToken }
```

### Luồng Xoay vòng Refresh Token (Token Rotation)
Khi `accessToken` hết hạn (sau 15 phút), Client gửi yêu cầu cấp mới:
1. Gửi `refreshToken` lên endpoint `POST /auth/refresh-token`.
2. Hệ thống kiểm tra xem token này có tồn tại trong bảng `RefreshToken` của DB không.
3. Nếu khớp và chưa hết hạn, hệ thống **xóa** Refresh Token cũ này đi (ngăn chặn replay attack) đồng thời cấp một cặp `accessToken` và `refreshToken` hoàn toàn mới.
4. Ghi nhận lịch sử thiết bị hoạt động mới.

---

## 💬 Realtime/WebSocket Chat

Cổng giao tiếp thời gian thực được tách riêng thành một WebSocket Gateway nằm trong namespace `/chats`:

* **Namespace**: `/chats`
* **Cơ chế xác thực**: Dựa trên WebSocket Gateway kết nối trực tiếp, lưu trữ ID người dùng cùng kết nối socket tương ứng trong bảng `Websocket`.
* **Luồng gửi tin nhắn**:
  1. Client kết nối và đăng ký sự kiện gửi tin nhắn.
  2. Sự kiện lắng nghe: `'send-message'` nhận nội dung tin nhắn.
  3. Sự kiện phát sóng: Phát ngược lại toàn bộ phòng thông qua sự kiện `'receive-message'` chứa payload gửi lên.

---

## 📖 API Documentation

Hệ thống tự động biên soạn tài liệu đặc tả API chuẩn OpenAPI v3 bằng Swagger. 

* **Swagger UI Endpoint**: `/swagger-api` (ví dụ chạy local: `http://localhost:3000/swagger-api`)
* **Cấu hình bảo mật có sẵn**:
  * **Access Token**: Cung cấp mã JWT thông qua cơ chế Bearer Token (nhập `Bearer <token>` vào nút Authorize).
  * **Payment API Key**: Sử dụng header `payment-api-key` để chạy thử nghiệm các webhook nhận cổng thanh toán bảo mật.

---

## 🚀 Installation

### Yêu cầu hệ thống
* **Node.js** phiên bản 18 trở lên (Khuyến nghị sử dụng v20+)
* **PostgreSQL** Database server đang chạy
* **Redis** Server đang chạy (hoặc sử dụng dịch vụ Cloud Redis như Redis Labs)

### Các bước cài đặt chi tiết

1. **Clone dự án về máy**:
   ```bash
   git clone <repository-url>
   cd ecommerce-api
   ```

2. **Cài đặt các gói thư viện phụ thuộc**:
   ```bash
   npm install
   ```

3. **Cấu hình biến môi trường**:
   Sao chép file cấu hình mẫu hoặc tạo file `.env` ở thư mục gốc của dự án và điền đầy đủ các thông tin cấu hình (tham khảo bảng ở mục bên dưới).

4. **Tạo cơ sở dữ liệu và đồng bộ Prisma Schema**:
   Chạy lệnh Migration để thiết lập các bảng trong PostgreSQL:
   ```bash
   npx prisma migrate dev
   ```

5. **Đồng bộ hóa các Quyền truy cập và Chức vụ (Permissions & Roles Seed)**:
   Để đảm bảo hệ thống có đủ quyền cho các chức danh như Admin, Client, Seller, hãy khởi chạy script gieo mầm dữ liệu (seed):
   ```bash
   npm run seed:all
   ```

6. **Chạy dự án ở môi trường phát triển**:
   ```bash
   npm run dev
   ```
   Ứng dụng sẽ khởi chạy tại cổng được thiết lập (mặc định là `http://localhost:3000`).

---

## 📋 Environment Variables

Các biến cấu hình bắt buộc phải khai báo trong file `.env` ở thư mục gốc:

| Tên biến | Kiểu dữ liệu | Mô tả | Ví dụ |
| :--- | :--- | :--- | :--- |
| `PORT` | Number | Cổng chạy của ứng dụng backend | `3000` |
| `DATABASE_URL` | String | URL kết nối cơ sở dữ liệu PostgreSQL | `postgresql://user:pass@localhost:5432/ecommerce` |
| `ACCESS_TOKEN_SECRET` | String | Mã bí mật dùng để ký chữ ký số Access Token JWT | `super-secret-access-key` |
| `REFRESH_TOKEN_SECRET` | String | Mã bí mật dùng để ký chữ ký số Refresh Token JWT | `super-secret-refresh-key` |
| `ACCESS_TOKEN_EXPIRES` | String | Thời gian hết hạn của Access Token | `15m` |
| `REFRESH_TOKEN_EXPIRES` | String | Thời gian hết hạn của Refresh Token | `7d` |
| `RESEND_API_KEY` | String | Khóa API gửi thư điện tử thông qua cổng Resend | `re_123456...` |
| `GOOGLE_CLIENT_ID` | String | Client ID lấy từ Google Cloud Console phục vụ OAuth2 | `877323-...apps.googleusercontent.com` |
| `GOOGLE_CLIENT_SECRET`| String | Client Secret lấy từ Google Cloud Console phục vụ OAuth2 | `GOCSPX-...` |
| `GOOGLE_REDIRECT_URI` | String | Link callback nhận mã xác nhận OAuth của Server | `http://localhost:3000/auth/google/callback` |
| `GOOGLE_CLIENT_REDIRECT_URI`| String| Link trang Frontend nhận token sau khi đăng nhập Google thành công| `http://localhost:3300/oauth-google-callback` |
| `CLOUDINARY_API_KEY` | String | API Key của dịch vụ lưu trữ ảnh Cloudinary | `898541993874671` |
| `CLOUDINARY_API_SECRET`| String | API Secret của dịch vụ Cloudinary | `AlAiBXsM...` |
| `CLOUDINARY_CLOUD_NAME`| String | Tên Cloud Account trên Cloudinary | `dgfvnpyp8` |
| `CLOUDINARY_URL` | String | URL kết nối trực tiếp đến Cloudinary | `cloudinary://89854...` |
| `PAYMENT_API_KEY` | String | Mã khóa API dùng để xác thực các webhook thanh toán | `your-payment-webhook-secret` |
| `REDIS_LABS_URI` | String | URI kết nối đến server Redis dùng cho caching & queue | `redis://default:pass@redis-server-url:18201` |
| `FALLBACK_LANGUAGE` | String | Ngôn ngữ mặc định nếu client không gửi yêu cầu dịch thuật | `en` |

---

## 🐳 Running with Docker

> [!NOTE]
> *Not implemented yet* — Hiện tại hệ thống chưa tích hợp sẵn file cấu hình `Dockerfile` và `docker-compose.yml`. Cải tiến này nằm trong danh sách phát triển tương lai.

---

## 📜 Scripts

Dưới đây là các câu lệnh vận hành chính được định nghĩa trong `package.json`:

* `npm run build`: Biên dịch mã nguồn TypeScript thành mã Javascript chạy trong thư mục `/dist`.
* `npm run dev`: Khởi chạy máy chủ NestJS ở chế độ phát triển, tự động tải lại dự án mỗi khi phát hiện thay đổi mã nguồn (`nest start --watch`).
* `npm run start`: Khởi chạy ứng dụng ở chế độ thường.
* `npm run start:prod`: Khởi chạy ứng dụng ở môi trường sản phẩm bằng cách đọc file Javascript đã biên dịch trong `/dist/main`.
* `npm run seed-permission`: Khởi tạo ứng dụng ngầm, duyệt qua các router stack để cập nhật toàn bộ Permissions vào database.
* `npm run seed-assign-permissions`: Phân tích và gán quyền tự động cho từng Role (Admin, Client, Seller) theo bộ quy tắc cấu hình trước.
* `npm run seed:all`: Khởi chạy đồng bộ liên tiếp tất cả các tiến trình seeding dữ liệu.
* `npm run test`: Thực hiện toàn bộ unit tests bằng Jest.
* `npm run test:e2e`: Thực hiện kiểm thử tích hợp đầu cuối (End-to-End Testing).
* `npm run test:cov`: Đo lường và xuất báo cáo độ phủ mã nguồn (code coverage).

---

## 🛡️ Security

Hệ thống áp dụng các tiêu chuẩn an toàn bảo mật nghiêm ngặt cho cấp độ Production:
1. **Password Hashing**: Mã hóa một chiều mật khẩu của người dùng bằng thuật toán **bcrypt** với độ muối cao (Salt rounds) trước khi lưu vào DB.
2. **Brute-Force Protection**: Cấu hình `ThrottlerGuard` giới hạn tần suất yêu cầu ở mức tối đa **7 requests mỗi 60 giây** cho một địa chỉ IP nhằm ngăn chặn tấn công spam hoặc dò tìm mật khẩu.
3. **Zod Validation Pipe**: Kiểm soát mọi dữ liệu đầu vào. Bất kỳ tham số payload nào thừa hoặc sai kiểu dữ liệu đều bị từ chối ngay lập tức ở tầng Filter của NestJS trước khi chạm đến tầng Service.
4. **Pessimistic Locking (`SELECT FOR UPDATE`)**: Khóa dòng dữ liệu tồn kho của SKU trong cơ sở dữ liệu khi tiến hành đặt hàng để chặn đứng lỗi xung đột luồng khi có hàng nghìn lượt thanh toán cùng một thời điểm.
5. **Database Transaction**: Rollback toàn bộ trạng thái ghi nếu một trong các bước checkout gặp sự cố lỗi logic.
6. **Payment API Key Protection**: Bảo mật cổng nhận webhook SePay bằng `PaymentAPIKeyGuard`, chỉ cho phép các máy chủ có API key hợp lệ truy cập.

---

## ⚡ Performance

Hệ thống được tối ưu hóa hiệu năng tối đa để phục vụ số lượng lớn truy cập:
* **Caching Layer (Redis Labs)**: Kết quả phân tích quyền truy cập của từng Role được lưu tạm trên Redis trong 30 phút. Nhờ đó, các request sau sẽ không phải truy vấn SQL tìm quyền trong DB, giảm tải hệ thống đáng kể.
* **Database Indexing**: Tạo các chỉ mục (Indexes) trên các cột truy vấn tần suất cao và các cột dùng để so sánh thời gian như `deletedAt` (cho cơ chế soft delete) và `expiresAt` (trên bảng Refresh Token và Verification Code).
* **Pagination**: Áp dụng phân trang bắt buộc ở mọi API truy vấn danh sách (sản phẩm, người dùng, quyền truy cập) giúp giảm tải lượng dữ liệu truyền dẫn và tối ưu hóa bộ nhớ đệm cơ sở dữ liệu.
* **Soft Delete Isolation**: Mọi truy vấn mặc định loại bỏ các bản ghi có `deletedAt !== null` giúp tối ưu kích thước tập dữ liệu hoạt động.

---

## 🔮 Future Improvements

Các định hướng nâng cấp hệ thống trong tương lai nhằm nâng cao chất lượng và quy mô dự án:
1. **Docker Containerization**: Bổ sung `Dockerfile` và `docker-compose.yml` để đóng gói toàn bộ ứng dụng cùng PostgreSQL, Redis thành một môi trường chạy nhất quán chỉ với một câu lệnh.
2. **Cloud Storage Provider Service**: Hiện thực hóa dịch vụ upload ảnh lưu trữ trên Cloud thông qua việc triển khai cụ thể Cloudinary Service sử dụng thông tin cấu hình có sẵn trong file `.env`.
3. **Elasticsearch Integration**: Nâng cấp chức năng tìm kiếm sản phẩm cơ bản bằng cách tích hợp Elasticsearch để hỗ trợ tìm kiếm toàn văn (Full-text search), gợi ý thông minh (Fuzzy search).
4. **Monitoring & Logging**: Tích hợp các hệ thống thu thập log tập trung như Winston/Pino kết hợp Prometheus và Grafana để giám sát sức khỏe hệ thống thời gian thực.
5. **Unit & E2E Testing**: Bổ sung mã nguồn kiểm thử độ bao phủ cho các dịch vụ cốt lõi như Order checkout, Webhook receiver để đảm bảo tính ổn định lâu dài.
