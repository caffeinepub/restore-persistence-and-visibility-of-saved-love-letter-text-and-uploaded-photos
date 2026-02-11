import Map "mo:core/Map";
import Text "mo:core/Text";
import Iter "mo:core/Iter";
import Array "mo:core/Array";
import Order "mo:core/Order";
import Runtime "mo:core/Runtime";
import MixinStorage "blob-storage/Mixin";
import Storage "blob-storage/Storage";
import Migration "migration";

(with migration = Migration.run)
actor {
  include MixinStorage();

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

  module Memory {
    public func compare(memory1 : Memory, memory2 : Memory) : Order.Order {
      Text.compare(memory1.id, memory2.id);
    };
  };

  module Reason {
    public func compare(reason1 : Reason, reason2 : Reason) : Order.Order {
      Text.compare(reason1.id, reason2.id);
    };
  };

  let memories = Map.empty<Text, Memory>();
  let reasons = Map.empty<Text, Reason>();
  var loveLetter : LoveLetter = {
    title = "To the Love of My Life";
    subtitle = "A heartfelt message on Valentine's Day";
    message = "";
  };

  public shared ({ caller }) func uploadMemory(id : Text, blob : Storage.ExternalBlob, caption : Text) : async () {
    let memory : Memory = {
      id;
      image = blob;
      caption;
    };
    memories.add(id, memory);
  };

  public query ({ caller }) func getMemory(id : Text) : async Memory {
    switch (memories.get(id)) {
      case (null) { Runtime.trap("Memory not found") };
      case (?memory) { memory };
    };
  };

  public query ({ caller }) func getAllMemories() : async [Memory] {
    memories.values().toArray().sort();
  };

  public shared ({ caller }) func addReason(id : Text, text : Text, icon : Text) : async () {
    let reason : Reason = {
      id;
      text;
      icon;
    };
    reasons.add(id, reason);
  };

  public shared ({ caller }) func updateReason(id : Text, newText : Text, newIcon : Text) : async () {
    switch (reasons.get(id)) {
      case (null) { Runtime.trap("Reason not found") };
      case (?_) {
        let updatedReason : Reason = {
          id;
          text = newText;
          icon = newIcon;
        };
        reasons.add(id, updatedReason);
      };
    };
  };

  public query ({ caller }) func getReason(id : Text) : async Reason {
    switch (reasons.get(id)) {
      case (null) { Runtime.trap("Reason not found") };
      case (?reason) { reason };
    };
  };

  public query ({ caller }) func getAllReasons() : async [Reason] {
    reasons.values().toArray().sort();
  };

  public query ({ caller }) func getAllReasonsByIcon() : async [Reason] {
    reasons.values().toArray().sort();
  };

  public shared ({ caller }) func setLoveLetter(newTitle : Text, newSubtitle : Text, newValue : Text) : async () {
    loveLetter := {
      title = newTitle;
      subtitle = newSubtitle;
      message = newValue;
    };
  };

  public query ({ caller }) func getLoveLetter() : async LoveLetter {
    loveLetter;
  };

  public shared ({ caller }) func deleteAllMemories() : async () {
    memories.clear();
  };
};
