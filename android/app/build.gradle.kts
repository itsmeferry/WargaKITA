import java.awt.RenderingHints
import java.awt.image.BufferedImage
import java.io.ByteArrayInputStream
import java.io.File
import java.util.Base64
import javax.imageio.ImageIO

plugins {
    id("com.android.application")
}

android {
    namespace = "com.wargakita.fsw"
    compileSdk = 37

    defaultConfig {
        applicationId = "com.wargakita.fsw"
        minSdk = 24
        targetSdk = 37
        versionCode = 72
        versionName = "2.2.1"
        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"

        buildConfigField("String", "SUPABASE_URL", "\"https://mcezxhdabiuckeztrftm.supabase.co\"")
        buildConfigField("String", "SUPABASE_ANON_KEY", "\"sb_publishable_Sto3oP18p0Jqin_QGSr5Hg_qRUoNMlG\"")
        buildConfigField("long", "BUILD_EPOCH_MS", "${System.currentTimeMillis()}L")
    }

    signingConfigs {
        create("release") {
            val ksPath = System.getenv("WK_KEYSTORE_PATH")
            if (!ksPath.isNullOrBlank()) {
                storeFile = file(ksPath)
                storePassword = System.getenv("WK_KEYSTORE_PASS") ?: ""
                keyAlias = System.getenv("WK_KEY_ALIAS") ?: ""
                keyPassword = System.getenv("WK_KEY_PASS") ?: ""
            }
        }
    }

    buildTypes {
        getByName("release") {
            isMinifyEnabled = false
            val ksPath = System.getenv("WK_KEYSTORE_PATH")
            if (!ksPath.isNullOrBlank()) {
                signingConfig = signingConfigs.getByName("release")
            }
        }
    }

    buildFeatures {
        buildConfig = true
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
}

kotlin {
    compilerOptions {
        jvmTarget.set(org.jetbrains.kotlin.gradle.dsl.JvmTarget.JVM_17)
    }
}

dependencies {
    implementation("androidx.core:core-ktx:1.19.1")
    implementation("androidx.appcompat:appcompat:1.8.0")
    implementation("androidx.activity:activity-ktx:1.13.0")
    implementation("androidx.webkit:webkit:1.18.0")
    implementation("androidx.core:core-splashscreen:1.2.0")
    testImplementation("junit:junit:4.13.2")
    testImplementation("org.json:json:20250517")
    androidTestImplementation("androidx.test:runner:1.6.2")
    androidTestImplementation("androidx.test:core:1.6.1")
    androidTestImplementation("androidx.test.ext:junit:1.2.1")
}

// Dynamic Launcher Icon: mipmap per palet/mode digenerate saat build dari
// source pack teks base64 (src/main/launcher-icons/*.png.b64, sumber 384px
// dari pack HD Ferry) agar repo tetap bisa dipush sebagai teks dan resource
// @mipmap/ic_launcher_<palet>_<mode> selalu tersedia untuk activity-alias.
abstract class GenerateLauncherIconsTask : DefaultTask() {
    @get:InputDirectory
    abstract val sourceDir: DirectoryProperty

    @get:OutputDirectory
    abstract val outputDir: DirectoryProperty

    @TaskAction
    fun generate() {
        val densities = linkedMapOf(
            "mipmap-mdpi" to 48,
            "mipmap-hdpi" to 72,
            "mipmap-xhdpi" to 96,
            "mipmap-xxhdpi" to 144,
            "mipmap-xxxhdpi" to 192
        )
        val sources = sourceDir.asFile.get()
            .listFiles { f -> f.name.endsWith(".png.b64") }
            ?.sortedBy { it.name } ?: emptyList()
        check(sources.size == 21) {
            "Launcher icon source pack tidak lengkap: ${sources.size}/21"
        }
        for (source in sources) {
            val name = source.name.removeSuffix(".png.b64")
            val bytes = Base64.getMimeDecoder().decode(source.readText())
            val image = ImageIO.read(ByteArrayInputStream(bytes))
                ?: error("Gagal membaca ikon $name")
            for ((folder, size) in densities) {
                val outDir = File(outputDir.asFile.get(), folder)
                outDir.mkdirs()
                val scaled = BufferedImage(
                    size, size, BufferedImage.TYPE_INT_ARGB
                )
                val g = scaled.createGraphics()
                g.setRenderingHint(
                    RenderingHints.KEY_INTERPOLATION,
                    RenderingHints.VALUE_INTERPOLATION_BILINEAR
                )
                g.setRenderingHint(
                    RenderingHints.KEY_RENDERING,
                    RenderingHints.VALUE_RENDER_QUALITY
                )
                g.drawImage(image, 0, 0, size, size, null)
                g.dispose()
                ImageIO.write(scaled, "png", File(outDir, "$name.png"))
            }
        }
    }
}

androidComponents {
    onVariants(selector().all()) { variant ->
        val suffix = variant.name.replaceFirstChar { it.uppercaseChar() }
        val generateLauncherIcons = tasks.register<GenerateLauncherIconsTask>(
            "generateLauncherIcons$suffix"
        ) {
            sourceDir.set(layout.projectDirectory.dir("src/main/launcher-icons"))
            outputDir.set(
                layout.buildDirectory.dir("generated/launcherRes/${variant.name}")
            )
        }
        variant.sources.res?.addGeneratedSourceDirectory(
            generateLauncherIcons,
            GenerateLauncherIconsTask::outputDir
        )
    }
}
