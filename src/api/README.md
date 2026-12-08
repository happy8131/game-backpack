# src/api

Supabase, RevenueCat 등 외부 서비스 호출은 이 폴더 안에서만 한다.
화면(`src/screens`)이나 게임(`src/games`)에서 직접 부르지 않고, 여기서 내보낸 함수를 사용한다.
(나중에 서버를 옮길 때 이 계층만 고치기 위함)
