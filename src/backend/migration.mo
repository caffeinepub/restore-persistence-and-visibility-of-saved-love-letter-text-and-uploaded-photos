import Map "mo:core/Map";
import Text "mo:core/Text";
import Storage "blob-storage/Storage";

module {
  type Memory = {
    id : Text;
    image : Storage.ExternalBlob;
    caption : Text;
  };

  type Reason = {
    id : Text;
    text : Text;
    icon : Text;
  };

  type LoveLetter = {
    title : Text;
    subtitle : Text;
    message : Text;
  };

  type Actor = {
    memories : Map.Map<Text, Memory>;
    reasons : Map.Map<Text, Reason>;
    loveLetter : LoveLetter;
  };

  public func run(old : Actor) : Actor {
    old;
  };
};
