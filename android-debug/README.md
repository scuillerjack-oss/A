# Clé de signature des APK de BÊTA — PUBLIQUE, NON SECRÈTE

`aneuf-debug.keystore` est une **clé de débogage** (alias `aneufdebug`, mots de passe `android`,
valable 30 ans). Elle est **volontairement commitée et publique** : elle ne protège rien.

Elle sert **UNIQUEMENT** à signer les APK de bêta fabriqués par `.github/workflows/android-apk.yml`.
Toujours la même signature = chaque nouvelle bêta s'installe **par-dessus** la précédente,
sans désinstaller, donc **sans perdre la partie**.

Empreinte SHA-256 : `aa83a189633b65741a3901567752561edbf369d1092f34877c3cf0701201248d`

- Ne jamais la remplacer ni la régénérer (la bêta suivante refuserait de s'installer par-dessus).
- Ne jamais l'utiliser pour Google Play : la vraie clé d'importation restera dans les secrets GitHub.
