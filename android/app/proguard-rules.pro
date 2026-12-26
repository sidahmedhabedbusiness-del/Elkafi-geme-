-keepattributes *Annotation*, Signature, InnerClasses, EnclosingMethod
-keepclassmembers class app.elkafi.games.GamePlayerActivity$NativeBridge {
    @android.webkit.JavascriptInterface <methods>;
}
-keep class app.elkafi.games.model.** { *; }
-dontwarn okhttp3.**
-dontwarn okio.**
-dontwarn org.conscrypt.**
-dontwarn org.openjsse.**
-dontwarn org.bouncycastle.**
