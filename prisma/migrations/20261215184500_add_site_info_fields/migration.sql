-- AlterTable
ALTER TABLE "SiteSetting" ADD COLUMN "facebookUrl" TEXT NOT NULL DEFAULT 'https://www.facebook.com/kimphu.kesatnoithatcongnghiep';
ALTER TABLE "SiteSetting" ADD COLUMN "tiktokUrl" TEXT NOT NULL DEFAULT 'https://www.tiktok.com/@kimphu.kesatnoithatcn';
ALTER TABLE "SiteSetting" ADD COLUMN "youtubeUrl" TEXT NOT NULL DEFAULT 'https://www.youtube.com/@giakekimphu';
ALTER TABLE "SiteSetting" ADD COLUMN "hotlineNumber" TEXT NOT NULL DEFAULT '0971069294';
ALTER TABLE "SiteSetting" ADD COLUMN "hotlineText" TEXT NOT NULL DEFAULT '097 106 92 94';
ALTER TABLE "SiteSetting" ADD COLUMN "address" TEXT NOT NULL DEFAULT '327/27 Hà Huy Giáp, Phường Thới An, TP.HCM';
ALTER TABLE "SiteSetting" ADD COLUMN "email" TEXT NOT NULL DEFAULT 'info.kesatkimphu@gmail.com';
