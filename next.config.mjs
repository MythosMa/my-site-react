/** @type {import('next').NextConfig} */

const nextConfig = {
  output: "standalone",
  // dev 服务器的 HMR / 内部资源默认只认 localhost；局域网里另一台机器走查时
  // 会带 Origin: http://<局域网地址>:3000，不在白名单里就被 403。
  // .local 是 Bonjour 名，不随 DHCP 变；IP 变了就更新这一行。仅 dev 生效。
  allowedDevOrigins: ["192.168.5.128", "mayuandeMacBook-Pro.local"],
  async rewrites() {
    if (process.env.NODE_ENV === 'development') {
      return [
        {
          source: '/:lng/dev-api/:path*',
          destination: process.env.NEXT_PUBLIC_BASE_URL + '/:path*', // 你的后端地址
        },
      ]
    }
    return []
  },
}

export default nextConfig
