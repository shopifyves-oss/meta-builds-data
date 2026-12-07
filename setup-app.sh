#!/bin/bash
# Създава/обновява Expo приложението в папка app/.
# Пускане (от папката WOW MOBILE APP):  bash setup-app.sh
set -e
cd "$(dirname "$0")"

if [ ! -d app ]; then
  echo "→ Създавам Expo проект (app/)..."
  npx --yes create-expo-app@latest app --template blank-typescript
fi

cd app
echo "→ Инсталирам нужните пакети..."
npx expo install expo-clipboard react-native-safe-area-context expo-status-bar expo-image expo-linear-gradient react-native-svg @react-native-async-storage/async-storage expo-haptics expo-constants expo-splash-screen @sentry/react-native expo-font @expo-google-fonts/cinzel

echo "→ Копирам кода на приложението..."
cp ../app-src/App.tsx ./App.tsx
mkdir -p src
cp -R ../app-src/src/. ./src/
rm -f src/data/specs.json   # данните вече идват от CDN

if [ -f ../cdn-url.txt ]; then
  URL=$(tr -d ' \r\n' < ../cdn-url.txt)
  echo "→ CDN: $URL"
else
  URL='https://example.github.io/meta-builds-data/v1'
  echo "! Липсва cdn-url.txt — първо пусни: bash publish-github.sh"
fi
# Sentry (доклади за сривове) — по желание: сложи DSN-а във файл sentry-dsn.txt
DSN=""
if [ -f ../sentry-dsn.txt ]; then DSN=$(tr -d ' \r\n' < ../sentry-dsn.txt); echo "→ Sentry: включен"; fi
printf "export const CDN_BASE = '%s';\nexport const SENTRY_DSN = '%s';\n" "$URL" "$DSN" > src/config.ts

# EAS Build (TestFlight / APK)
cp ../app-src/eas.json ./eas.json

# Икона, начален екран и име: Project Azeroth
mkdir -p assets
cp -R ../app-src/assets/. ./assets/
node -e "
const fs=require('fs');const j=JSON.parse(fs.readFileSync('app.json','utf8'));const e=j.expo;
e.name='Project Azeroth';e.version=e.version||'1.0.0';e.slug='project-azeroth';e.scheme='projectazeroth';
e.userInterfaceStyle='dark';e.backgroundColor='#090B10';e.icon='./assets/icon.png';
e.ios=Object.assign({},e.ios,{supportsTablet:true,bundleIdentifier:'com.projectazeroth.app'});
e.android=Object.assign({},e.android,{package:'com.projectazeroth.app',adaptiveIcon:{backgroundColor:'#07090D',foregroundImage:'./assets/android-icon-foreground.png',backgroundImage:'./assets/android-icon-background.png',monochromeImage:'./assets/android-icon-monochrome.png'}});
const plugins=(e.plugins||[]).filter(p=>(Array.isArray(p)?p[0]:p)!=='expo-splash-screen');
plugins.push(['expo-splash-screen',{image:'./assets/splash-icon.png',imageWidth:180,resizeMode:'contain',backgroundColor:'#090B10'}]);
e.plugins=plugins;
fs.writeFileSync('app.json',JSON.stringify(j,null,2));
"

echo ""
echo "Готово! Стартирай с:  cd app && npx expo start"
echo "Билд за телефон (EAS):  cd app && eas build --profile preview --platform android"
