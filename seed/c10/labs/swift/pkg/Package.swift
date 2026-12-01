// swift-tools-version:6.0
import PackageDescription
let package = Package(name: "Lab", targets: [.executableTarget(name: "Lab", swiftSettings: [.swiftLanguageMode(.v6)]), .testTarget(name: "LabTests", dependencies: ["Lab"])])
