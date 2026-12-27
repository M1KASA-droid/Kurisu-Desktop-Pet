function chatError(code,lang){
  const messages={
    setup:['请先配置 API','Set up an API first','API を設定してください'],
    address:['请填 HTTPS 地址，本机可用 HTTP','Use HTTPS, or HTTP on localhost','HTTPS またはローカル HTTP を使用してください'],
    rekey:['地址已变，请重新输入密钥或先移除旧配置','New endpoint. Re-enter the key or remove the old setup.','接続先が変わりました。キーを再入力するか設定を削除してください'],
    auth:['请检查 API 密钥及访问权限','Check API key and permissions','API キーと権限を確認してください'],
    storage:['无法安全读写配置，请重新输入密钥','Secure storage failed. Re-enter your key.','保存できません。キーを再入力してください'],
    model:['请检查模型名、接口路径和流式选项','Check model, endpoint and streaming option','モデル名、URL、ストリーム設定を確認してください'],
    format:['请使用兼容 Chat Completions 的接口','Expected a Chat Completions response','Chat Completions 互換 API が必要です'],
    network:['连接失败，请检查地址和网络','Connection failed. Check URL and network.','接続先とネットワークを確認してください'],
    limit:['请求受限，请检查额度或稍后重试','Check your usage limit or try again later','利用枠を確認するか、後でお試しください'],
    long:['消息过长，请缩短后重试','Message too long. Try a shorter request.','メッセージが長すぎます'],
    timeout:['连接超时，请重试','Request timed out. Try again.','タイムアウトしました'],
    busy:['正在生成，请稍候','Please wait for the current reply','返信をお待ちください'],
    stopped:['已停止','Stopped','停止しました']
  };
  return (messages[code]||messages.network)[{zh:0,en:1,ja:2}[lang]||0];
}
