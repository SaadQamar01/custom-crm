#import "AppDelegate.h"

#import <React/RCTBundleURLProvider.h>
#import <PushKit/PushKit.h>
#import <AVFoundation/AVFoundation.h>

@interface AppDelegate () <PKPushRegistryDelegate>
@property (nonatomic, strong) PKPushRegistry *voipRegistry;
@end

@implementation AppDelegate

- (BOOL)application:(UIApplication *)application didFinishLaunchingWithOptions:(NSDictionary *)launchOptions
{
  self.moduleName = @"Dailer";
  // You can add your custom initial props in the dictionary below.
  // They will be passed down to the ViewController used by React Native.
  self.initialProps = @{};

  // Initialize PushKit for VoIP
  [self initializePushKit];
  
  // Configure audio session for VoIP
  [self configureAudioSession];

  return [super application:application didFinishLaunchingWithOptions:launchOptions];
}

- (void)initializePushKit
{
  self.voipRegistry = [[PKPushRegistry alloc] initWithQueue:dispatch_get_main_queue()];
  self.voipRegistry.delegate = self;
  self.voipRegistry.desiredPushTypes = [NSSet setWithObject:PKPushTypeVoIP];
}

- (void)configureAudioSession
{
  NSError *error = nil;
  AVAudioSession *audioSession = [AVAudioSession sharedInstance];
  [audioSession setCategory:AVAudioSessionCategoryPlayAndRecord
                       mode:AVAudioSessionModeVoiceChat
                    options:AVAudioSessionCategoryOptionAllowBluetooth | AVAudioSessionCategoryOptionAllowBluetoothA2DP
                      error:&error];
  if (error) {
    NSLog(@"Error configuring audio session: %@", error);
  }
  [audioSession setActive:YES error:&error];
  if (error) {
    NSLog(@"Error activating audio session: %@", error);
  }
}

#pragma mark - PKPushRegistryDelegate

- (void)pushRegistry:(PKPushRegistry *)registry didUpdatePushCredentials:(PKPushCredentials *)pushCredentials forType:(PKPushType)type
{
  NSLog(@"PushKit device token updated");
  if ([type isEqualToString:PKPushTypeVoIP]) {
    // Convert token to string
    const unsigned char *tokenBytes = (const unsigned char *)[pushCredentials.token bytes];
    NSMutableString *tokenString = [NSMutableString string];
    for (NSUInteger i = 0; i < [pushCredentials.token length]; i++) {
      [tokenString appendFormat:@"%02.2hhx", tokenBytes[i]];
    }
    NSLog(@"VoIP Push Token: %@", tokenString);
    
    // Send token to React Native
    [[NSNotificationCenter defaultCenter] postNotificationName:@"voipPushTokenUpdated"
                                                        object:nil
                                                      userInfo:@{@"token": tokenString}];
  }
}

- (void)pushRegistry:(PKPushRegistry *)registry didInvalidatePushTokenForType:(PKPushType)type
{
  NSLog(@"PushKit token invalidated");
}

- (void)pushRegistry:(PKPushRegistry *)registry didReceiveIncomingPushWithPayload:(PKPushPayload *)payload forType:(PKPushType)type withCompletionHandler:(void (^)(void))completion
{
  NSLog(@"Received VoIP push notification");
  // Handle incoming call notification
  if (completion) {
    completion();
  }
}

- (NSURL *)sourceURLForBridge:(RCTBridge *)bridge
{
  return [self getBundleURL];
}

- (NSURL *)getBundleURL
{
#if DEBUG
  return [[RCTBundleURLProvider sharedSettings] jsBundleURLForBundleRoot:@"index"];
#else
  return [[NSBundle mainBundle] URLForResource:@"main" withExtension:@"jsbundle"];
#endif
}

@end
