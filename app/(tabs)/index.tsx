import { useDiarySave } from "@/http/useDiarySave";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import {
  Alert,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Text, TextInput, TouchableOpacity,
  TouchableWithoutFeedback,
  View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Index() {
  const [inputValue, setInputValue] = useState('');
  const [currentDate, setCurrentDate] = useState('');

  useEffect(() => {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    setCurrentDate(`${year}-${month}-${day}`);
  }, []);

  const { saveDiary, loading, error, saveSuccess, resetSaveState } = useDiarySave();


  const handleButtonPress = async () => {
    // 点击保存时先收起键盘
    Keyboard.dismiss();
    if (inputValue.trim()) {
      const result = await saveDiary({
        userId: 1,
        content: inputValue,
        mood:1,
        title:"测试",
      });

      console.log('保存日记内容：', inputValue);
      Alert.alert('成功', '日记保存成功！');
      setInputValue('');
      router.replace('/history');
    } else {
      Alert.alert('提示', '请输入日记内容后再保存～');
    }
  };

  function handleTextChange(text: string): void {
    setInputValue(text);
    console.log(text);
  }

  // 收起键盘的方法
  const dismissKeyboard = () => {
    Keyboard.dismiss();
  };

  return (
    <TouchableWithoutFeedback onPress={dismissKeyboard} accessible={false}>
      <SafeAreaView className="flex-1 p-4 bg-white">
        {/* 2. KeyboardAvoidingView：键盘弹出时自动上移页面，适配iOS/Android */}
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'} // iOS用padding，Android用height
          style={{ flex: 1 }}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 60 : 20} // 适配SafeArea高度
        >
          {/* 垂直布局容器 */}
          <View className="flex-1 flex-col">
            {/* 日期文本 */}
            <Text className="text-2xl font-bold text-left text-blue-500 mb-2 p-4">
              {currentDate}
            </Text>

            {/* 输入框：flex:1 撑满剩余空间 */}
            <TextInput
              placeholder='请完成今日的日记：'
              placeholderTextColor="#999999"
              value={inputValue}
              autoCapitalize="none"
              // 3. 点击完成按钮收起键盘（关键：returnKeyType + onSubmitEditing）
              returnKeyType="done"
              onSubmitEditing={dismissKeyboard}
              editable={true}
              multiline={true}
              onChangeText={handleTextChange}
              className="
                flex-1 h-auto 
                p-4 border border-gray-300 rounded-lg 
                text-left text-base
                m-2
              "
              style={{
                textAlignVertical: 'top',
                lineHeight: Platform.OS === 'ios' ? 20 : 18
              }}
            />

            {/* 按钮容器：固定在输入框下方，键盘弹出时随页面上移 */}
            <View className="mt-6 items-center mb-4">
              <TouchableOpacity
                onPress={handleButtonPress}
                disabled={!inputValue.trim()}
                className={`
                  px-8 py-3 rounded-lg 
                  ${inputValue.trim() ? 'bg-blue-500' : 'bg-gray-300'}
                `}
              >
                <Text className="text-white font-medium text-lg">保存</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </TouchableWithoutFeedback>
  );
}