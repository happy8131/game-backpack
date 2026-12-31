import { useEffect, useRef, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';

import { useI18n } from '@/i18n';

import type { StageResult } from '../stages';
import { MapHeroes } from './map-heroes';
import { MAP_IMAGES, mapFrame } from './map-images';
import { MapNode, type MapNodeState } from './map-node';
import { MapPath } from './map-path';
import { pathIndexOfNode, pointOnPath } from './map-walk';
import { getStageNumberOf, stagesOfWorld, type JungleStage } from './stages';
import { useMapWalk } from './use-map-walk';
import { JUNGLE_WORLDS } from './worlds';

// 정글 모험 월드 지도 (19-3c1, 참고 그림처럼): 길 위에 스테이지 자리 5개와 출구.
// 깬 자리에는 대표 몹이 나타나고, 두 주인공 말이 점선을 따라 걸어간다. 배경은 월드마다 도트 그림 한 장 (19-3d, map-images.ts)
type WorldMapProps = {
  worldIndex: number;
  selectedStageId: string;
  bestResults: ReadonlyMap<string, StageResult>;
  // 막 깬 스테이지: 얼굴이 톡 나오고 다음 자리(보스면 출구)로 걸어간다
  arrivalStageId: string | null;
  getNodeState: (stage: JungleStage) => MapNodeState;
  canEnterWorld: (worldIndex: number) => boolean;
  onPressStage: (stage: JungleStage) => void;
  onChangeWorld: (worldIndex: number) => void;
  // 걸어가기를 마쳤을 때 (다음 자리 또는 다음 월드 첫 자리)
  onArrived: (stageId: string, worldIndex: number) => void;
};

const ARRIVAL_DELAY_MS = 700;

export function WorldMap({
  worldIndex,
  selectedStageId,
  bestResults,
  arrivalStageId,
  getNodeState,
  canEnterWorld,
  onPressStage,
  onChangeWorld,
  onArrived,
}: WorldMapProps) {
  const { t } = useI18n();
  const world = JUNGLE_WORLDS[worldIndex];
  const stages = stagesOfWorld(worldIndex);
  const nodeIndexOf = (stageId: string) => {
    const slot = stages.findIndex((stage) => stage.id === stageId);
    return pathIndexOfNode(world.path, slot < 0 ? 0 : slot);
  };
  const [size, setSize] = useState({ width: 0, height: 0 });
  const startStageId = arrivalStageId ?? selectedStageId;
  const walk = useMapWalk(nodeIndexOf(startStageId));
  const arriving = useRef(arrivalStageId !== null);

  // 막 깬 스테이지에서 다음 자리로 걸어간다 (보스면 출구 → 다음 월드)
  useEffect(() => {
    if (arrivalStageId === null) return;
    const slot = stages.findIndex((stage) => stage.id === arrivalStageId);
    const timer = setTimeout(() => {
      if (slot >= stages.length - 1) {
        walk.walkTo(pathIndexOfNode(world.path, 'exit'), () => {
          arriving.current = false;
          const next = Math.min(JUNGLE_WORLDS.length - 1, worldIndex + 1);
          onArrived(stagesOfWorld(next)[0].id, next);
        });
        return;
      }
      const next = stages[slot + 1];
      walk.walkTo(nodeIndexOf(next.id), () => {
        arriving.current = false;
        onArrived(next.id, worldIndex);
      });
    }, ARRIVAL_DELAY_MS);
    return () => clearTimeout(timer);
    // 지도를 연 처음 한 번만 (막 깬 스테이지가 바뀔 때)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [arrivalStageId]);

  // 다른 자리를 고르면 그 자리로 걸어간다
  useEffect(() => {
    if (arriving.current) return;
    walk.walkTo(nodeIndexOf(selectedStageId));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedStageId]);

  const onLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    setSize({ width, height });
  };
  const selected = stages.find((stage) => stage.id === selectedStageId) ?? stages[0];
  const canPrev = worldIndex > 0;
  const canNext = worldIndex < JUNGLE_WORLDS.length - 1 && canEnterWorld(worldIndex + 1);
  const frame = mapFrame(size.width, size.height);

  return (
    <View style={[styles.map, { backgroundColor: world.ground }]} onLayout={onLayout}>
      {size.width > 0 && (
        <View style={[styles.frame, frame]}>
          <Image source={MAP_IMAGES[world.id]} fadeDuration={0} style={{ width: frame.width, height: frame.height }} />
          <MapPath path={world.path} width={frame.width} height={frame.height} />
          {stages.map((stage, slot) => {
            const point = pointOnPath(world.path, pathIndexOfNode(world.path, slot));
            const number = getStageNumberOf(stage);
            return (
              <MapNode
                key={stage.id}
                x={point.x * frame.width}
                y={point.y * frame.height}
                state={getNodeState(stage)}
                boss={slot === stages.length - 1}
                face={stage.config.face}
                stars={bestResults.get(stage.id)?.stars ?? 0}
                pop={stage.id === arrivalStageId}
                selected={stage.id === selectedStageId}
                label={t('jungle.map.nodeLabel', { number, name: t(stage.config.nameKey) })}
                onPress={() => onPressStage(stage)}
              />
            );
          })}
          <MapHeroes path={world.path} position={walk.position} width={frame.width} height={frame.height} />
        </View>
      )}
      {/* 위: 월드 이름과 고른 코스 이름, ◀ ▶ 월드 넘기기 */}
      <View style={styles.header} pointerEvents="box-none">
        <Pressable
          onPress={() => canPrev && onChangeWorld(worldIndex - 1)}
          disabled={!canPrev}
          accessibilityRole="button"
          accessibilityLabel={t('jungle.map.prevWorld')}
          style={[styles.arrow, !canPrev && styles.hidden]}>
          <Text style={styles.arrowText}>◀</Text>
        </Pressable>
        <View style={styles.titleBox}>
          <Text style={styles.worldName}>{t(world.nameKey)}</Text>
          <Text style={styles.courseName} numberOfLines={1}>
            {`${getStageNumberOf(selected)}. ${t(selected.config.nameKey)}`}
          </Text>
        </View>
        <Pressable
          onPress={() => canNext && onChangeWorld(worldIndex + 1)}
          disabled={!canNext}
          accessibilityRole="button"
          accessibilityLabel={t('jungle.map.nextWorld')}
          style={[styles.arrow, !canNext && styles.hidden]}>
          <Text style={styles.arrowText}>▶</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  map: {
    flex: 1,
    overflow: 'hidden',
  },
  frame: {
    position: 'absolute',
  },
  header: {
    position: 'absolute',
    top: 8,
    left: 8,
    right: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  titleBox: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 14,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
  },
  worldName: {
    color: '#ffd23f',
    fontSize: 18,
    fontWeight: '900',
  },
  courseName: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '700',
  },
  arrow: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
  },
  arrowText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '900',
  },
  hidden: {
    opacity: 0,
  },
});
