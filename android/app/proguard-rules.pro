# Add project specific ProGuard rules here.
# You can control the set of applied configuration files using the
# proguardFiles setting in build.gradle.
#
# For more details, see
#   http://developer.android.com/guide/developing/tools/proguard.html

# If your project uses WebView with JS, uncomment the following
# and specify the fully qualified class name to the JavaScript interface
# class:
#-keepclassmembers class fqcn.of.javascript.interface.for.webview {
#   public *;
#}

# Uncomment this to preserve the line number information for
# debugging stack traces.
-keepattributes SourceFile,LineNumberTable,*Annotation*,Signature,InnerClasses,EnclosingMethod

# Capacitor & plugins
-keep class com.getcapacitor.** { *; }
-keep @com.getcapacitor.annotation.CapacitorPlugin class * { *; }
-keepclassmembers class * {
    @com.getcapacitor.PluginMethod <methods>;
}

# Cordova & nodejs-mobile / capawesome nodejs
-keep class org.apache.cordova.** { *; }
-keep class com.janeasystems.cdvnodejsmobile.** { *; }
-keep class io.capawesome.capacitorjs.plugins.nodejs.** { *; }
-keepclassmembers class * {
    native <methods>;
}

# Barcode scanner / Gson
-keep class com.outsystems.plugins.barcode.** { *; }
-dontwarn com.google.gson.annotations.SerializedName

# WebView JS interfaces
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}

# App & Play Billing
-keep class com.teke.educacion.** { *; }
-keep class com.android.billingclient.** { *; }
-dontwarn com.google.android.gms.**
